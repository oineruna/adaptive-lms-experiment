import { buildMissionForSlot } from '../data/domainTasks';
import { UI_CATALOG_MAP } from '../data/uiCatalog';
import type {
  BaselineOrderMode,
  BlockEvaluation,
  DomainAreaId,
  ExperimentConfig,
  ExperimentSession,
  InstructionMode,
  PlannedTrial,
  TrialRecord,
  UiSummaryMetric,
  UiVariantId,
  WorkItem
} from '../types/experiment';

export const SCHEMA_VERSION = '2026.11-adaptive-studio-v6';

export interface EvaluationQuestion {
  key: 'easeRating' | 'findabilityRating' | 'controlRating' | 'preferenceRating' | 'naturalnessRating';
  label: string;
  lowAnchor: string;
  highAnchor: string;
}

export const EVALUATION_QUESTIONS: EvaluationQuestion[] = [
  {
    key: 'easeRating',
    label: '直前の画面構成は，作業を進めるうえで直感的で扱いやすかった',
    lowAnchor: '扱いにくい (1)',
    highAnchor: '非常に扱いやすい (7)'
  },
  {
    key: 'findabilityRating',
    label: '目的の項目や設定箇所まで迷わずたどり着けた',
    lowAnchor: '非常に迷った (1)',
    highAnchor: 'すぐに見つかった (7)'
  },
  {
    key: 'controlRating',
    label: '画面の変化や配置が，自分の操作意図・制御感と合っていた',
    lowAnchor: '思い通りでない (1)',
    highAnchor: '思い通りだった (7)'
  },
  {
    key: 'preferenceRating',
    label: '普段の履修管理画面として，この表示方式を引き続き使いたい',
    lowAnchor: '使いたくない (1)',
    highAnchor: 'ぜひ使いたい (7)'
  },
  {
    key: 'naturalnessRating',
    label: '画面の見え方や切り替わり方に不自然な違和感（ストレス）を感じなかった',
    lowAnchor: '強い違和感がある (1)',
    highAnchor: '違和感はない (7)'
  }
];

function extractNumericSeed(participantId: string): number {
  const digits = participantId.replace(/\D/g, '');
  if (digits.length > 0) return Number.parseInt(digits, 10);
  let sum = 0;
  for (let i = 0; i < participantId.length; i++) {
    sum += participantId.charCodeAt(i);
  }
  return sum;
}

/**
 * 参加者IDに応じて循環シフト（Williams 近似）したUIブロック順序を生成する
 */
export function generateBalancedUiOrder(
  enabledUiIds: UiVariantId[],
  participantId: string,
  baselineOrderMode: BaselineOrderMode = 'fixed-first'
): UiVariantId[] {
  const unique = Array.from(new Set(enabledUiIds));
  if (unique.length <= 1) return unique;

  if (baselineOrderMode === 'balanced-random') {
    const shift = extractNumericSeed(participantId) % unique.length;
    const rotated = [...unique.slice(shift), ...unique.slice(0, shift)];
    if (extractNumericSeed(participantId) % 2 === 1) {
      rotated.reverse();
    }
    return rotated;
  }

  const nonBaseline = unique.filter(id => id !== 'u00');
  const shift = extractNumericSeed(participantId) % Math.max(1, nonBaseline.length);
  const rotated = [...nonBaseline.slice(shift), ...nonBaseline.slice(0, shift)];

  if (extractNumericSeed(participantId) % 2 === 1) {
    rotated.reverse();
  }

  return unique.includes('u00') ? ['u00', ...rotated] : rotated;
}

export function createExperimentSession(config: ExperimentConfig): ExperimentSession {
  const uiOrder = generateBalancedUiOrder(
    config.enabledUiIds,
    config.participantId,
    config.baselineOrderMode ?? 'fixed-first'
  );
  const plannedTrials: PlannedTrial[] = [];
  let globalIndex = 0;

  for (let p = 0; p < config.practiceCount; p++) {
    plannedTrials.push({
      globalIndex,
      blockIndex: -1,
      withinBlockIndex: p,
      targetUiId: 'u00',
      initialDisplayUiId: 'u00',
      isPostTrigger: false,
      triggerMode: 'static',
      isPractice: true,
      isHit: true,
      canRevert: false,
      mission: buildMissionForSlot(`${config.seed}-practice`, p)
    });
    globalIndex++;
  }

  uiOrder.forEach((uiId, blockIndex) => {
    const spec = UI_CATALOG_MAP[uiId];
    const useHistoryTrigger = config.triggerMode === 'history-triggered' && uiId !== 'u00';

    // Miss はトリガー発動後のUIに配置して前段基準UIで空振りさせない
    const missIdx =
      config.includeMissTrials && spec.usesRecommendation && config.trialsPerBlock >= 3
        ? config.trialsPerBlock >= 4
          ? config.trialsPerBlock - 2
          : 1
        : -1;

    for (let t = 0; t < config.trialsPerBlock; t++) {
      const isBaselineTrial = useHistoryTrigger && t === 0;
      const isHit = isBaselineTrial ? true : t !== missIdx;
      const canRevert = uiId !== 'u00' && t === config.trialsPerBlock - 1;
      const missionSlot = config.practiceCount + blockIndex * config.trialsPerBlock + t;

      plannedTrials.push({
        globalIndex,
        blockIndex,
        withinBlockIndex: t,
        targetUiId: uiId,
        initialDisplayUiId: isBaselineTrial ? 'u00' : uiId,
        isPostTrigger: useHistoryTrigger && t > 0,
        triggerMode: uiId === 'u00' ? 'static' : config.triggerMode,
        isPractice: false,
        isHit,
        canRevert,
        mission: buildMissionForSlot(`${config.seed}-${config.participantId}`, missionSlot)
      });
      globalIndex++;
    }
  });

  return {
    schemaVersion: SCHEMA_VERSION,
    config,
    uiOrder,
    plannedTrials,
    currentTrialIndex: 0,
    pendingEvaluationBlockIndex: null,
    trialRecords: [],
    evaluations: [],
    startedAtIso: new Date().toISOString(),
    finishedAtIso: null
  };
}

export function createTrialRecord(
  trial: PlannedTrial,
  chromeMode: ExperimentConfig['chromeMode'],
  nowMs: number,
  instructionMode: InstructionMode = 'accuracy-priority'
): TrialRecord {
  const preTargetDomainReady =
    trial.initialDisplayUiId === 'u07' || trial.initialDisplayUiId === 'u22';
  return {
    globalIndex: trial.globalIndex,
    blockIndex: trial.blockIndex,
    withinBlockIndex: trial.withinBlockIndex,
    targetUiId: trial.targetUiId,
    displayedUiId: trial.initialDisplayUiId,
    completedUiId: trial.initialDisplayUiId,
    triggerMode: trial.triggerMode,
    chromeMode,
    instructionMode,
    isPostTrigger: trial.isPostTrigger,
    isPractice: trial.isPractice,
    isHit: trial.isHit,
    canRevert: trial.canRevert,
    revertedToBaseline: false,
    revertAtMs: null,
    missionId: trial.mission.id,
    targetDomain: trial.mission.domain,
    targetItemId: trial.mission.targetItemId,
    targetOption: trial.mission.targetOption,
    startedAtMs: nowMs,
    firstTargetDomainAtMs: preTargetDomainReady ? nowMs : null,
    firstTargetItemAtMs: null,
    completedAtMs: null,
    totalMs: null,
    navClicks: 0,
    itemOpenClicks: 0,
    archiveErrors: 0,
    decoyClicks: 0,
    missionToggleCount: 0,
    usedShortcut: false
  };
}

export function logNavClick(
  record: TrialRecord,
  trial: PlannedTrial,
  domain: DomainAreaId,
  nowMs: number
): TrialRecord {
  const isTarget = domain === trial.mission.domain;
  return {
    ...record,
    navClicks: record.navClicks + 1,
    firstTargetDomainAtMs:
      isTarget && record.firstTargetDomainAtMs === null ? nowMs : record.firstTargetDomainAtMs
  };
}

export function logItemSelect(
  record: TrialRecord,
  trial: PlannedTrial,
  item: WorkItem,
  nowMs: number,
  options?: { shortcut?: boolean }
): TrialRecord {
  const isTarget = !item.isArchived && item.id === trial.mission.targetItemId;
  const isDecoy = !trial.isHit && !item.isArchived && item.id === trial.mission.decoyItemId;

  return {
    ...record,
    itemOpenClicks: record.itemOpenClicks + 1,
    archiveErrors: item.isArchived ? record.archiveErrors + 1 : record.archiveErrors,
    decoyClicks: isDecoy ? record.decoyClicks + 1 : record.decoyClicks,
    usedShortcut: record.usedShortcut || Boolean(options?.shortcut),
    firstTargetItemAtMs:
      isTarget && record.firstTargetItemAtMs === null ? nowMs : record.firstTargetItemAtMs
  };
}

export function logMissionToggle(record: TrialRecord): TrialRecord {
  return {
    ...record,
    missionToggleCount: record.missionToggleCount + 1
  };
}

export function logRevertBaseline(record: TrialRecord, nowMs: number): TrialRecord {
  if (record.revertedToBaseline) return record;
  return {
    ...record,
    revertedToBaseline: true,
    revertAtMs: nowMs,
    completedUiId: 'u00'
  };
}

export interface SubmitOutcome {
  correct: boolean;
  reason: 'success' | 'archived_item' | 'wrong_item' | 'wrong_option';
  updatedRecord: TrialRecord;
}

export function evaluateOptionSubmit(
  record: TrialRecord,
  trial: PlannedTrial,
  item: WorkItem,
  chosenOption: string,
  nowMs: number
): SubmitOutcome {
  if (item.isArchived) {
    return {
      correct: false,
      reason: 'archived_item',
      updatedRecord: { ...record, archiveErrors: record.archiveErrors + 1 }
    };
  }
  if (item.id !== trial.mission.targetItemId) {
    return {
      correct: false,
      reason: 'wrong_item',
      updatedRecord: { ...record, decoyClicks: record.decoyClicks + 1 }
    };
  }
  if (chosenOption !== trial.mission.targetOption) {
    return {
      correct: false,
      reason: 'wrong_option',
      updatedRecord: record
    };
  }

  return {
    correct: true,
    reason: 'success',
    updatedRecord: {
      ...record,
      firstTargetItemAtMs: record.firstTargetItemAtMs ?? nowMs,
      itemOpenClicks: Math.max(1, record.itemOpenClicks),
      completedAtMs: nowMs,
      totalMs: Math.max(0, Math.round(nowMs - record.startedAtMs))
    }
  };
}

function escapeCsvCell(value: unknown): string {
  const s = String(value ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportTrialsCsv(session: ExperimentSession): string {
  const headers = [
    'participant_id',
    'trigger_mode',
    'chrome_mode',
    'instruction_mode',
    'global_index',
    'block_index',
    'within_block_index',
    'target_ui_id',
    'displayed_ui_id',
    'completed_ui_id',
    'is_post_trigger',
    'is_practice',
    'is_hit',
    'can_revert',
    'reverted_to_baseline',
    'target_domain',
    'target_item_id',
    'target_option',
    'decision_latency_ms',
    'total_ms',
    'nav_clicks',
    'item_open_clicks',
    'archive_errors',
    'decoy_clicks',
    'mission_toggles',
    'used_shortcut'
  ];

  const rows = session.trialRecords.map(r => {
    const decisionLatencyMs =
      r.firstTargetItemAtMs !== null ? Math.round(r.firstTargetItemAtMs - r.startedAtMs) : '';
    return [
      session.config.participantId,
      r.triggerMode,
      r.chromeMode,
      r.instructionMode ?? session.config.instructionMode ?? 'accuracy-priority',
      r.globalIndex,
      r.blockIndex,
      r.withinBlockIndex,
      r.targetUiId,
      r.displayedUiId,
      r.completedUiId,
      r.isPostTrigger ? 1 : 0,
      r.isPractice ? 1 : 0,
      r.isHit ? 1 : 0,
      r.canRevert ? 1 : 0,
      r.revertedToBaseline ? 1 : 0,
      r.targetDomain,
      r.targetItemId,
      r.targetOption,
      decisionLatencyMs,
      r.totalMs ?? '',
      r.navClicks,
      r.itemOpenClicks,
      r.archiveErrors,
      r.decoyClicks,
      r.missionToggleCount,
      r.usedShortcut ? 1 : 0
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return '\uFEFF' + [headers.join(','), ...rows].join('\n');
}

export function exportEvaluationsCsv(session: ExperimentSession): string {
  const headers = [
    'participant_id',
    'block_index',
    'ui_id',
    'ui_name',
    'trigger_mode',
    'reverted_in_block',
    'ease_rating',
    'findability_rating',
    'control_rating',
    'preference_rating',
    'naturalness_rating',
    'mean_score',
    'trigger_perception_note',
    'comment',
    'submitted_at_iso'
  ];

  const rows = session.evaluations.map(ev =>
    [
      session.config.participantId,
      ev.blockIndex,
      ev.uiId,
      UI_CATALOG_MAP[ev.uiId].name,
      ev.triggerMode,
      ev.revertedInBlock ? 1 : 0,
      ev.easeRating,
      ev.findabilityRating,
      ev.controlRating,
      ev.preferenceRating,
      ev.naturalnessRating,
      ev.meanScore.toFixed(2),
      ev.triggerPerceptionNote ?? '',
      ev.comment,
      ev.submittedAtIso
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return '\uFEFF' + [headers.join(','), ...rows].join('\n');
}

export function computeSummaryMetrics(session: ExperimentSession): UiSummaryMetric[] {
  // 基準ブロック（u00）の平均完了時間を取得し，各適応UIのΔ時間算出に使う
  const u00Logs = session.trialRecords.filter(
    r => !r.isPractice && r.targetUiId === 'u00' && r.totalMs !== null
  );
  const u00MeanMs =
    u00Logs.length > 0
      ? u00Logs.reduce((acc, r) => acc + (r.totalMs as number), 0) / u00Logs.length
      : null;

  return session.uiOrder.map(uiId => {
    const logs = session.trialRecords.filter(r => !r.isPractice && r.targetUiId === uiId);
    const validTimes = logs.map(r => r.totalMs).filter((v): v is number => v !== null);
    const meanTotalMs =
      validTimes.length > 0
        ? Math.round(validTimes.reduce((a, b) => a + b, 0) / validTimes.length)
        : null;

    // 適応UIそのものを実際に操作した試行（t=0 の u00 事前試行や Revert 後の u00 試行を除外）
    const pureAdaptedTimes = logs
      .filter(r => r.displayedUiId === uiId && !r.revertedToBaseline && r.totalMs !== null)
      .map(r => r.totalMs as number);
    const pureAdaptedMeanMs =
      pureAdaptedTimes.length > 0
        ? Math.round(pureAdaptedTimes.reduce((a, b) => a + b, 0) / pureAdaptedTimes.length)
        : null;

    // 切替直後（t=1） vs 定着後（t>=2）
    const transitionTimes = logs
      .filter(
        r =>
          r.isPostTrigger &&
          r.withinBlockIndex === 1 &&
          r.displayedUiId === uiId &&
          !r.revertedToBaseline &&
          r.totalMs !== null
      )
      .map(r => r.totalMs as number);
    const transitionTrialMs =
      transitionTimes.length > 0
        ? Math.round(transitionTimes.reduce((a, b) => a + b, 0) / transitionTimes.length)
        : null;

    const settledTimes = logs
      .filter(
        r =>
          r.isPostTrigger &&
          r.withinBlockIndex >= 2 &&
          r.displayedUiId === uiId &&
          !r.revertedToBaseline &&
          r.totalMs !== null
      )
      .map(r => r.totalMs as number);
    const settledMeanMs =
      settledTimes.length > 0
        ? Math.round(settledTimes.reduce((a, b) => a + b, 0) / settledTimes.length)
        : null;

    const preTimes = logs
      .filter(r => !r.isPostTrigger && r.totalMs !== null)
      .map(r => r.totalMs as number);
    const postTimes = logs
      .filter(r => r.isPostTrigger && r.totalMs !== null)
      .map(r => r.totalMs as number);

    const preTriggerMeanMs =
      preTimes.length > 0
        ? Math.round(preTimes.reduce((a, b) => a + b, 0) / preTimes.length)
        : null;
    const postTriggerMeanMs =
      postTimes.length > 0
        ? Math.round(postTimes.reduce((a, b) => a + b, 0) / postTimes.length)
        : null;

    const hitTimes = logs
      .filter(r => r.isHit && r.totalMs !== null && r.displayedUiId === uiId && !r.revertedToBaseline)
      .map(r => r.totalMs as number);
    const missTimes = logs
      .filter(r => !r.isHit && r.totalMs !== null && r.displayedUiId === uiId && !r.revertedToBaseline)
      .map(r => r.totalMs as number);

    let missPenaltyMs: number | null = null;
    if (hitTimes.length > 0 && missTimes.length > 0) {
      const hitAvg = hitTimes.reduce((a, b) => a + b, 0) / hitTimes.length;
      const missAvg = missTimes.reduce((a, b) => a + b, 0) / missTimes.length;
      missPenaltyMs = Math.round(missAvg - hitAvg);
    }

    const ev = session.evaluations.find(e => e.uiId === uiId);
    const meanSubjective = ev ? Number(ev.meanScore.toFixed(2)) : null;

    const deltaVsU00Ms =
      uiId !== 'u00' && pureAdaptedMeanMs !== null && u00MeanMs !== null
        ? Math.round(pureAdaptedMeanMs - u00MeanMs)
        : null;

    let divergenceLabel = 'データ不足';
    if (uiId === 'u00') {
      divergenceLabel = '基準（U00）';
    } else if (deltaVsU00Ms !== null && meanSubjective !== null) {
      const faster = deltaVsU00Ms <= 0;
      const highSubj = meanSubjective >= 4.0;
      if (faster && highSubj) divergenceLabel = '順当改善（高速・好感）';
      else if (faster && !highSubj) divergenceLabel = '主客乖離（速いが違和感）';
      else if (!faster && highSubj) divergenceLabel = '安心感先行（遅いが好感）';
      else divergenceLabel = '要除外・悪化（遅く低評価）';
    } else if (meanSubjective !== null) {
      divergenceLabel = meanSubjective >= 4.0 ? '高主観（比較U00なし）' : '低主観（比較U00なし）';
    }

    return {
      uiId,
      trialCount: logs.length,
      meanTotalMs,
      pureAdaptedMeanMs,
      transitionTrialMs,
      settledMeanMs,
      deltaVsU00Ms,
      postTriggerMeanMs,
      preTriggerMeanMs,
      missPenaltyMs,
      totalErrors: logs.reduce((acc, r) => acc + r.archiveErrors + r.decoyClicks, 0),
      reverted: logs.some(r => r.revertedToBaseline),
      meanSubjective,
      naturalnessScore: ev ? ev.naturalnessRating : null,
      divergenceLabel
    };
  });
}

export function buildEvaluationRecord(
  blockIndex: number,
  uiId: UiVariantId,
  triggerMode: ExperimentConfig['triggerMode'],
  revertedInBlock: boolean,
  ratings: {
    easeRating: number;
    findabilityRating: number;
    controlRating: number;
    preferenceRating: number;
    naturalnessRating: number;
  },
  comment: string,
  triggerPerceptionNote?: string
): BlockEvaluation {
  const meanScore =
    (ratings.easeRating +
      ratings.findabilityRating +
      ratings.controlRating +
      ratings.preferenceRating +
      ratings.naturalnessRating) /
    5;

  return {
    blockIndex,
    uiId,
    triggerMode,
    revertedInBlock,
    ...ratings,
    meanScore,
    triggerPerceptionNote,
    comment,
    submittedAtIso: new Date().toISOString()
  };
}
