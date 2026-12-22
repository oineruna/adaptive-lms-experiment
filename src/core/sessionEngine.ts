import { buildMissionForSlot } from '../data/domainTasks';
import { DOMAIN_AREAS, UI_CATALOG_MAP } from '../data/uiCatalog';
import type {
  AdoptionDecision,
  BaselineOrderMode,
  BlockEvaluation,
  DomainAreaId,
  ExperimentConfig,
  ExperimentSession,
  InstructionMode,
  PlannedTrial,
  SurveyTelemetry,
  TargetRowZone,
  TaskType,
  TrialRecord,
  TrialTelemetrySnapshot,
  UiSummaryMetric,
  UiVariantId,
  WorkItem
} from '../types/experiment';

export const SCHEMA_VERSION = '2026.12-adaptive-studio-v20';

export interface EvaluationQuestion {
  key: 'easeRating' | 'predictabilityRating' | 'naturalnessRating';
  label: string;
  lowAnchor: string;
  highAnchor: string;
  scaleLabels: [string, string, string, string, string];
}

export const EVALUATION_QUESTIONS: EvaluationQuestion[] = [
  {
    key: 'easeRating',
    label: '【手順のスムーズさ】項目を選んで保存するまでの手順は，手間なくスムーズでしたか？',
    lowAnchor: '非常に手間 (1)',
    highAnchor: '非常にスムーズ (5)',
    scaleLabels: ['非常に手間', '少し手間', 'どちらでもない', 'ほぼスムーズ', '非常にスムーズ']
  },
  {
    key: 'predictabilityRating',
    label: '【初見の分かりやすさ】どこを押せばよいか，初見でも分かりやすかったですか？',
    lowAnchor: '非常に迷った (1)',
    highAnchor: 'すぐ分かった (5)',
    scaleLabels: ['非常に迷った', '少し迷った', 'どちらでもない', 'ほぼ分かった', 'すぐ分かった']
  },
  {
    key: 'naturalnessRating',
    label: '【見た目の自然さ】この画面の見え方は自然でしたか？',
    lowAnchor: '全く不自然 (1)',
    highAnchor: 'とても自然 (5)',
    scaleLabels: ['全く不自然', '少し不自然', 'どちらでもない', 'ほぼ自然', 'とても自然']
  }
];

function extractOrderIndex(participantId: string): number {
  const trimmed = participantId.trim();
  // 連番型 ID（例: P01..P18, 01..18）はそのまま連続した行番号へ割り当て，衝突を防ぐ
  const seqMatch = /^[A-Za-z_-]*0*(\d+)$/.exec(trimmed);
  if (seqMatch) {
    return Math.max(0, Number.parseInt(seqMatch[1], 10) - 1);
  }
  // ランダム英数字コード（例: K7M4P2）は FNV-1a で全文字均等ハッシュ
  let h = 2166136261 >>> 0;
  for (let i = 0; i < trimmed.length; i++) {
    h ^= trimmed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * 厳密な Williams (1949) Balanced Latin Square の全行を生成する
 * - 偶数 n: n 行（各位置・各隣接ペアが厳密に1回ずつ出現）
 * - 奇数 n: 2n 行（9 UI なら 18 行：各位置・全 72 通りの隣接順序ペアが厳密に2回ずつ出現）
 */
export function buildWilliamsLatinSquare<T>(items: T[]): T[][] {
  const n = items.length;
  if (n <= 1) return [items.slice()];

  const baseIdx: number[] = [];
  for (let c = 0; c < n; c++) {
    if (c === 0) {
      baseIdx.push(0);
    } else if (c % 2 === 1) {
      baseIdx.push(Math.ceil(c / 2));
    } else {
      baseIdx.push(n - c / 2);
    }
  }

  const rows: T[][] = [];
  for (let r = 0; r < n; r++) {
    rows.push(baseIdx.map(v => items[(v + r) % n]));
  }
  if (n % 2 === 1) {
    const revBase = [...baseIdx].reverse();
    for (let r = 0; r < n; r++) {
      rows.push(revBase.map(v => items[(v + r) % n]));
    }
  }
  return rows;
}

/**
 * 参加者IDに応じて厳密な Williams Balanced Latin Square の1行を選択して提示順序を生成する
 */
export function generateBalancedUiOrder(
  enabledUiIds: UiVariantId[],
  participantId: string,
  baselineOrderMode: BaselineOrderMode = 'fixed-first'
): UiVariantId[] {
  const unique = Array.from(new Set(enabledUiIds));
  if (unique.length <= 1) return unique;

  const orderIdx = extractOrderIndex(participantId);

  if (baselineOrderMode === 'balanced-random') {
    const square = buildWilliamsLatinSquare(unique);
    return square[orderIdx % square.length];
  }

  const nonBaseline = unique.filter(id => id !== 'u00');
  const square = buildWilliamsLatinSquare(nonBaseline);
  const ordered = square[orderIdx % square.length];
  return unique.includes('u00') ? ['u00', ...ordered] : ordered;
}

export function createExperimentSession(config: ExperimentConfig): ExperimentSession {
  const mode = config.baselineOrderMode ?? 'balanced-random';
  const uniqueUis = Array.from(new Set(config.enabledUiIds));
  const fullSquare = buildWilliamsLatinSquare(
    mode === 'balanced-random' ? uniqueUis : uniqueUis.filter(id => id !== 'u00')
  );
  const williamsOrderRow = extractOrderIndex(config.participantId) % Math.max(1, fullSquare.length);
  const uiOrder = generateBalancedUiOrder(config.enabledUiIds, config.participantId, mode);
  const plannedTrials: PlannedTrial[] = [];
  let globalIndex = 0;

  const mixCycle: TaskType[] = ['compare-pick', 'slot-match', 'open-branch'];
  const zoneCycle: TargetRowZone[] = ['top', 'mid', 'bottom'];
  const optionSlotCycle: (1 | 2 | 3)[] = [1, 2, 3];
  const participantOffset = extractOrderIndex(config.participantId);
  const domainIds = DOMAIN_AREAS.map(a => a.id);

  const pickNonTargetInitialDomain = (targetDomain: DomainAreaId, stepSeed: number): DomainAreaId => {
    const targetIdx = Math.max(0, domainIds.indexOf(targetDomain));
    const offset = 1 + (Math.abs(stepSeed) % (domainIds.length - 1));
    return domainIds[(targetIdx + offset) % domainIds.length];
  };

  for (let p = 0; p < config.practiceCount; p++) {
    const mission = buildMissionForSlot(
      `${config.seed}-practice`,
      p,
      mixCycle[p % mixCycle.length],
      zoneCycle[p % zoneCycle.length],
      0,
      0,
      optionSlotCycle[p % optionSlotCycle.length]
    );
    plannedTrials.push({
      globalIndex,
      blockIndex: -1,
      withinBlockIndex: p,
      targetUiId: 'u01',
      initialDisplayUiId: 'u01',
      initialDomain: pickNonTargetInitialDomain(mission.domain, p),
      isPostTrigger: false,
      triggerMode: 'static',
      isPractice: true,
      isHit: true,
      canRevert: false,
      mission
    });
    globalIndex++;
  }

  uiOrder.forEach((uiId, blockIndex) => {
    const spec = UI_CATALOG_MAP[uiId];
    const useHistoryTrigger = config.triggerMode === 'history-triggered' && uiId !== 'u00';

    // Miss 配置：Y切替時は発動後（t>=1），静的固定時はブロックごとに3型へ均等ローテーション
    let missIdx = -1;
    if (config.includeMissTrials && spec.usesRecommendation && config.trialsPerBlock >= 2) {
      if (useHistoryTrigger) {
        const postCount = config.trialsPerBlock - 1;
        missIdx = 1 + (blockIndex % Math.max(1, postCount));
      } else {
        missIdx = blockIndex % config.trialsPerBlock;
      }
    }

    for (let t = 0; t < config.trialsPerBlock; t++) {
      const isBaselineTrial = useHistoryTrigger && t === 0;
      const isHit = isBaselineTrial ? true : t !== missIdx;
      // M1: 静的比較実験（static）では標準UI復帰ボタンを出さず試行欠損・要求特性バイアスを防ぐ
      const canRevert = useHistoryTrigger && t === config.trialsPerBlock - 1;
      const missionSlot = config.practiceCount + blockIndex * config.trialsPerBlock + t;
      // 3×3×3 相互直交ラテン方格（MOLS）：各 UI 3 試行でタスク3型・行ゾーン3区分・選択肢位置3スロットが各1回均等出現し，全9ブロックでペア直交
      const row3 = Math.floor(blockIndex / 3);
      const col3 = blockIndex % 3;
      const forcedType = mixCycle[(blockIndex + participantOffset + t) % mixCycle.length];
      const forcedZone =
        zoneCycle[(row3 + blockIndex + participantOffset + t) % zoneCycle.length];
      const forcedOptionSlot =
        optionSlotCycle[(col3 + row3 + blockIndex + participantOffset + t) % optionSlotCycle.length];

      const mission = buildMissionForSlot(
        `${config.seed}-${config.participantId}`,
        missionSlot,
        forcedType,
        forcedZone,
        participantOffset,
        blockIndex + 1,
        forcedOptionSlot
      );

      plannedTrials.push({
        globalIndex,
        blockIndex,
        withinBlockIndex: t,
        targetUiId: uiId,
        initialDisplayUiId: isBaselineTrial ? 'u00' : uiId,
        initialDomain: pickNonTargetInitialDomain(
          mission.domain,
          participantOffset + blockIndex * config.trialsPerBlock + t
        ),
        isPostTrigger: useHistoryTrigger && t > 0,
        triggerMode: uiId === 'u00' ? 'static' : config.triggerMode,
        isPractice: false,
        isHit,
        canRevert,
        mission
      });
      globalIndex++;
    }
  });

  return {
    schemaVersion: SCHEMA_VERSION,
    config,
    uiOrder,
    williamsOrderRow,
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
  instructionMode: InstructionMode = 'accuracy-priority',
  readyWaitMs: number | null = null
): TrialRecord {
  const preTargetDomainReady =
    trial.initialDisplayUiId === 'u07' || trial.initialDisplayUiId === 'u22';
  const domainIds = DOMAIN_AREAS.map(a => a.id);
  const targetIdx = domainIds.indexOf(trial.mission.domain);
  const resolvedInitialDomain =
    trial.initialDomain ??
    domainIds[(Math.max(0, targetIdx) + 1) % domainIds.length];
  const initialIdx = domainIds.indexOf(resolvedInitialDomain);
  const domainTabDistance =
    targetIdx >= 0 && initialIdx >= 0 ? Math.abs(targetIdx - initialIdx) : undefined;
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
    taskType: trial.mission.taskType,
    targetRowZone: trial.mission.targetRowZone,
    targetOptionSlot: trial.mission.targetOptionSlot,
    initialDomain: resolvedInitialDomain,
    domainTabDistance,
    targetDomain: trial.mission.domain,
    targetItemId: trial.mission.targetItemId,
    targetOption: trial.mission.targetOption,
    instructionShownAtMs: nowMs,
    readyWaitMs,
    readTimeMs: null,
    startedAtMs: nowMs,
    firstPointerMoveLatencyMs: null,
    firstActionAtMs: null,
    firstActionLatencyMs: null,
    firstTargetDomainAtMs: preTargetDomainReady ? nowMs : null,
    firstTargetItemAtMs: null,
    completedAtMs: null,
    totalMs: null,
    totalMouseClicks: 0,
    mouseDistancePx: 0,
    mouseDirectionChanges: 0,
    scrollEventCount: 0,
    scrollDistancePx: 0,
    keyPressCount: 0,
    hesitationPauseCount: 0,
    maxPauseMs: 0,
    navClicks: 0,
    itemOpenClicks: 0,
    backToListClicks: 0,
    optionChangeClicks: 0,
    wrongItemSubmits: 0,
    wrongOptionSubmits: 0,
    archiveErrors: 0,
    decoyClicks: 0,
    instructionRecheckCount: 0,
    missionToggleCount: 0,
    usedShortcut: false,
    windowBlurCount: 0,
    clickIntervalMeanMs: null,
    viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 0,
    viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 0,
    itemHoverCount: 0,
    uniqueItemsHovered: 0,
    pointerTypesUsed: [],
    startClickPos: null,
    optimalMouseDistancePx: null,
    mousePathEfficiencyRatio: null,
    maxDeviationPx: null,
    meanSegmentDeviationPx: null,
    pointerTrajectory: [],
    clickEvents: [],
    actionTrace: []
  };
}

export function markOperationStarted(
  record: TrialRecord,
  trial: PlannedTrial,
  nowMs: number
): TrialRecord {
  const preTargetDomainReady =
    trial.initialDisplayUiId === 'u07' || trial.initialDisplayUiId === 'u22';
  return {
    ...record,
    readTimeMs: Math.max(0, Math.round(nowMs - record.instructionShownAtMs)),
    startedAtMs: nowMs,
    firstTargetDomainAtMs: preTargetDomainReady ? nowMs : null
  };
}

export function mergeTelemetrySnapshot(
  record: TrialRecord,
  snap: TrialTelemetrySnapshot
): TrialRecord {
  const firstActionAtMs = record.firstActionAtMs ?? snap.firstActionAtMs;
  const firstActionLatencyMs =
    firstActionAtMs !== null
      ? Math.max(0, Math.round(firstActionAtMs - record.startedAtMs))
      : record.firstActionLatencyMs;

  const roundedDist = Math.round(snap.mouseDistancePx);
  const optimalDist =
    typeof snap.optimalMouseDistancePx === 'number' && snap.optimalMouseDistancePx > 0
      ? Math.round(snap.optimalMouseDistancePx)
      : record.optimalMouseDistancePx ?? null;
  const pathEfficiency =
    optimalDist && optimalDist > 0 && roundedDist > 0
      ? Number((roundedDist / optimalDist).toFixed(3))
      : snap.mousePathEfficiencyRatio ?? record.mousePathEfficiencyRatio ?? null;

  return {
    ...record,
    firstActionAtMs,
    firstActionLatencyMs,
    firstPointerMoveLatencyMs:
      snap.firstPointerMoveLatencyMs ?? record.firstPointerMoveLatencyMs ?? null,
    totalMouseClicks: snap.totalMouseClicks,
    mouseDistancePx: roundedDist,
    mouseDirectionChanges: snap.mouseDirectionChanges,
    scrollEventCount: snap.scrollEventCount,
    scrollDistancePx: Math.round(snap.scrollDistancePx),
    keyPressCount: snap.keyPressCount,
    hesitationPauseCount: snap.hesitationPauseCount,
    maxPauseMs: Math.round(snap.maxPauseMs),
    optionChangeClicks: snap.optionChangeClicks,
    windowBlurCount: snap.windowBlurCount ?? record.windowBlurCount ?? 0,
    clickIntervalMeanMs: snap.clickIntervalMeanMs ?? record.clickIntervalMeanMs ?? null,
    itemHoverCount: snap.itemHoverCount ?? record.itemHoverCount ?? 0,
    uniqueItemsHovered: snap.uniqueItemsHovered ?? record.uniqueItemsHovered ?? 0,
    pointerTypesUsed: snap.pointerTypesUsed ?? record.pointerTypesUsed ?? [],
    startClickPos: snap.startClickPos ?? record.startClickPos ?? null,
    optimalMouseDistancePx: optimalDist,
    mousePathEfficiencyRatio: pathEfficiency,
    maxDeviationPx:
      typeof snap.maxDeviationPx === 'number'
        ? Math.round(snap.maxDeviationPx)
        : record.maxDeviationPx ?? null,
    meanSegmentDeviationPx:
      typeof snap.meanSegmentDeviationPx === 'number'
        ? Math.round(snap.meanSegmentDeviationPx)
        : record.meanSegmentDeviationPx ?? null,
    pointerTrajectory: snap.pointerTrajectory ?? record.pointerTrajectory ?? [],
    clickEvents: snap.clickEvents ?? record.clickEvents ?? [],
    actionTrace: snap.actionTrace ?? record.actionTrace ?? []
  };
}

export function logNavClick(
  record: TrialRecord,
  trial: PlannedTrial,
  domain: DomainAreaId,
  nowMs: number
): TrialRecord {
  const isTarget = domain === trial.mission.domain;
  const firstActionAtMs = record.firstActionAtMs ?? nowMs;
  return {
    ...record,
    navClicks: record.navClicks + 1,
    firstActionAtMs,
    firstActionLatencyMs: Math.max(0, Math.round(firstActionAtMs - record.startedAtMs)),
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
  const firstActionAtMs = record.firstActionAtMs ?? nowMs;

  return {
    ...record,
    itemOpenClicks: record.itemOpenClicks + 1,
    firstActionAtMs,
    firstActionLatencyMs: Math.max(0, Math.round(firstActionAtMs - record.startedAtMs)),
    archiveErrors: item.isArchived ? record.archiveErrors + 1 : record.archiveErrors,
    decoyClicks: isDecoy ? record.decoyClicks + 1 : record.decoyClicks,
    usedShortcut: record.usedShortcut || Boolean(options?.shortcut),
    firstTargetItemAtMs:
      isTarget && record.firstTargetItemAtMs === null ? nowMs : record.firstTargetItemAtMs
  };
}

export function logBackToList(record: TrialRecord): TrialRecord {
  return {
    ...record,
    backToListClicks: record.backToListClicks + 1
  };
}

export function logInstructionRecheck(record: TrialRecord): TrialRecord {
  return {
    ...record,
    instructionRecheckCount: record.instructionRecheckCount + 1,
    missionToggleCount: record.missionToggleCount + 1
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
  const firstActionAtMs = record.firstActionAtMs ?? nowMs;
  const baseWithFirst: TrialRecord = {
    ...record,
    firstActionAtMs,
    firstActionLatencyMs: Math.max(0, Math.round(firstActionAtMs - record.startedAtMs))
  };

  if (item.isArchived) {
    return {
      correct: false,
      reason: 'archived_item',
      updatedRecord: { ...baseWithFirst, archiveErrors: baseWithFirst.archiveErrors + 1 }
    };
  }
  if (item.id !== trial.mission.targetItemId) {
    return {
      correct: false,
      reason: 'wrong_item',
      updatedRecord: {
        ...baseWithFirst,
        wrongItemSubmits: baseWithFirst.wrongItemSubmits + 1,
        decoyClicks: baseWithFirst.decoyClicks + 1
      }
    };
  }
  if (chosenOption !== trial.mission.targetOption) {
    return {
      correct: false,
      reason: 'wrong_option',
      updatedRecord: {
        ...baseWithFirst,
        wrongOptionSubmits: baseWithFirst.wrongOptionSubmits + 1
      }
    };
  }

  return {
    correct: true,
    reason: 'success',
    updatedRecord: {
      ...baseWithFirst,
      firstTargetItemAtMs: baseWithFirst.firstTargetItemAtMs ?? nowMs,
      itemOpenClicks: Math.max(1, baseWithFirst.itemOpenClicks),
      completedAtMs: nowMs,
      totalMs: Math.max(0, Math.round(nowMs - baseWithFirst.startedAtMs))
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
    'williams_order_row',
    'trigger_mode',
    'chrome_mode',
    'instruction_mode',
    'global_index',
    'block_index',
    'within_block_index',
    'target_ui_id',
    'change_axis',
    'uses_recommendation',
    'dom_nav_to_list',
    'dom_list_columns',
    'dom_interactive_count',
    'dom_nav_area_ratio',
    'dom_item_area_norm',
    'dom_mean_font_px',
    'dom_mean_border_px',
    'dom_mean_radius_px',
    'dom_shadow_ratio',
    'dom_contrast_ratio',
    'dom_nav_shift_px',
    'dom_nav_shift_norm',
    'dom_mean_item_shift_px',
    'dom_mean_item_shift_norm',
    'dom_mean_item_dy_px',
    'dom_item_area_ratio',
    'dom_nav_relation_changed',
    'dom_align_change_ratio',
    'dom_align_edge_change_ratio',
    'dom_pc_align_change_ratio',
    'dom_hidden_ratio',
    'dom_backdrop_blur_px',
    'prev_ui_id',
    'prev_dom_nav_shift_px',
    'prev_dom_nav_shift_norm',
    'prev_dom_item_shift_px',
    'prev_dom_align_change_ratio',
    'prev_dom_align_edge_change_ratio',
    'prev_dom_nav_relation_changed',
    'displayed_ui_id',
    'completed_ui_id',
    'is_post_trigger',
    'is_practice',
    'is_hit',
    'can_revert',
    'reverted_to_baseline',
    'revert_elapsed_ms',
    'task_type',
    'target_row_zone',
    'initial_domain',
    'domain_tab_distance',
    'target_domain',
    'target_item_id',
    'target_option',
    'read_time_ms',
    'first_action_latency_ms',
    'first_domain_latency_ms',
    'decision_latency_ms',
    'detail_operation_ms',
    'total_ms',
    'log_total_ms',
    'total_mouse_clicks',
    'click_interval_mean_ms',
    'mouse_distance_px',
    'mouse_avg_speed_px_s',
    'mouse_direction_changes',
    'scroll_events',
    'scroll_distance_px',
    'key_press_count',
    'hesitation_pause_count',
    'max_pause_ms',
    'window_blur_count',
    'viewport_width',
    'viewport_height',
    'nav_clicks',
    'item_open_clicks',
    'back_to_list_clicks',
    'option_change_clicks',
    'wrong_item_submits',
    'wrong_option_submits',
    'archive_errors',
    'decoy_clicks',
    'instruction_rechecks',
    'mission_toggles',
    'used_shortcut'
  ];

  const rows = session.trialRecords.map(r => {
    const firstDomainLatencyMs =
      r.firstTargetDomainAtMs !== null ? Math.max(0, Math.round(r.firstTargetDomainAtMs - r.startedAtMs)) : '';
    const decisionLatencyMs =
      r.firstTargetItemAtMs !== null ? Math.max(0, Math.round(r.firstTargetItemAtMs - r.startedAtMs)) : '';
    const detailOperationMs =
      r.completedAtMs !== null && r.firstTargetItemAtMs !== null
        ? Math.max(0, Math.round(r.completedAtMs - r.firstTargetItemAtMs))
        : '';
    const mouseAvgSpeedPxS =
      r.totalMs && r.totalMs > 0 ? Math.round(((r.mouseDistancePx ?? 0) / r.totalMs) * 1000) : 0;
    const revertElapsedMs =
      r.revertAtMs !== null ? Math.max(0, Math.round(r.revertAtMs - r.startedAtMs)) : '';
    const spec = UI_CATALOG_MAP[r.targetUiId];
    const usesRec = spec?.usesRecommendation ? 1 : 0;
    const changeAxis = spec?.changeAxis ?? '';
    const domSnap = session.blockDomSummaries?.[r.targetUiId];
    return [
      session.config.participantId,
      session.williamsOrderRow ?? '',
      r.triggerMode,
      r.chromeMode,
      r.instructionMode ?? session.config.instructionMode ?? 'accuracy-priority',
      r.globalIndex,
      r.blockIndex,
      r.withinBlockIndex,
      r.targetUiId,
      changeAxis,
      usesRec,
      domSnap?.navToListRelation ?? '',
      domSnap?.listColumnCount ?? '',
      domSnap?.interactiveElementCount ?? '',
      domSnap?.navAreaRatio ?? '',
      domSnap?.meanItemAreaNorm ?? '',
      domSnap?.meanFontSizePx ?? '',
      domSnap?.meanBorderWidthPx ?? '',
      domSnap?.meanBorderRadiusPx ?? '',
      domSnap?.shadowedItemRatio ?? '',
      domSnap?.meanItemContrastRatio ?? '',
      domSnap?.navShiftDistPx ?? '',
      domSnap?.navShiftNorm ?? '',
      domSnap?.meanItemShiftPx ?? '',
      domSnap?.meanItemShiftNorm ?? '',
      domSnap?.meanItemShiftDyPx ?? '',
      domSnap?.meanItemAreaRatio ?? '',
      domSnap?.navRelationChanged === null || domSnap?.navRelationChanged === undefined
        ? ''
        : domSnap.navRelationChanged
          ? 1
          : 0,
      domSnap?.alignmentChangeRatio ?? '',
      domSnap?.alignmentEdgeChangeRatio ?? '',
      domSnap?.parentChildAlignChangeRatio ?? '',
      domSnap?.hiddenItemRatio ?? '',
      domSnap?.maxBackdropBlurPx ?? '',
      domSnap?.prevUiId ?? '',
      domSnap?.prevNavShiftDistPx ?? '',
      domSnap?.prevNavShiftNorm ?? '',
      domSnap?.prevMeanItemShiftPx ?? '',
      domSnap?.prevAlignmentChangeRatio ?? '',
      domSnap?.prevAlignmentEdgeChangeRatio ?? '',
      domSnap?.prevNavRelationChanged === null || domSnap?.prevNavRelationChanged === undefined
        ? ''
        : domSnap.prevNavRelationChanged
          ? 1
          : 0,
      r.displayedUiId,
      r.completedUiId,
      r.isPostTrigger ? 1 : 0,
      r.isPractice ? 1 : 0,
      r.isHit ? 1 : 0,
      r.canRevert ? 1 : 0,
      r.revertedToBaseline ? 1 : 0,
      revertElapsedMs,
      r.taskType,
      r.targetRowZone ?? '',
      r.initialDomain ?? '',
      r.domainTabDistance ?? '',
      r.targetDomain,
      r.targetItemId,
      r.targetOption,
      r.readTimeMs ?? '',
      r.firstActionLatencyMs ?? '',
      firstDomainLatencyMs,
      decisionLatencyMs,
      detailOperationMs,
      r.totalMs ?? '',
      r.totalMs && r.totalMs > 0 ? Math.log(r.totalMs).toFixed(4) : '',
      r.totalMouseClicks ?? 0,
      r.clickIntervalMeanMs ?? '',
      r.mouseDistancePx ?? 0,
      mouseAvgSpeedPxS,
      r.mouseDirectionChanges ?? 0,
      r.scrollEventCount ?? 0,
      r.scrollDistancePx ?? 0,
      r.keyPressCount ?? 0,
      r.hesitationPauseCount ?? 0,
      r.maxPauseMs ?? 0,
      r.windowBlurCount ?? 0,
      r.viewportWidth ?? 0,
      r.viewportHeight ?? 0,
      r.navClicks,
      r.itemOpenClicks,
      r.backToListClicks ?? 0,
      r.optionChangeClicks ?? 0,
      r.wrongItemSubmits ?? 0,
      r.wrongOptionSubmits ?? 0,
      r.archiveErrors,
      r.decoyClicks,
      r.instructionRecheckCount ?? 0,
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
    'change_axis',
    'dom_nav_to_list',
    'dom_list_columns',
    'dom_interactive_count',
    'dom_nav_area_ratio',
    'dom_item_area_norm',
    'dom_mean_font_px',
    'dom_mean_border_px',
    'dom_mean_radius_px',
    'dom_shadow_ratio',
    'dom_contrast_ratio',
    'dom_nav_shift_px',
    'dom_nav_shift_norm',
    'dom_mean_item_shift_px',
    'dom_mean_item_shift_norm',
    'dom_mean_item_dy_px',
    'dom_item_area_ratio',
    'dom_nav_relation_changed',
    'dom_align_change_ratio',
    'dom_align_edge_change_ratio',
    'dom_pc_align_change_ratio',
    'dom_hidden_ratio',
    'dom_backdrop_blur_px',
    'prev_ui_id',
    'prev_dom_nav_shift_px',
    'prev_dom_nav_shift_norm',
    'prev_dom_item_shift_px',
    'prev_dom_align_change_ratio',
    'prev_dom_align_edge_change_ratio',
    'prev_dom_nav_relation_changed',
    'trigger_mode',
    'reverted_in_block',
    'ease_rating',
    'findability_rating',
    'predictability_rating',
    'control_rating',
    'preference_rating',
    'naturalness_rating',
    'mean_score',
    'z_ease',
    'z_findability',
    'z_predictability',
    'z_naturalness',
    'z_preference',
    'z_mean',
    'adoption_decision',
    'impression_tags',
    'trigger_perception_note',
    'pref_layout_style',
    'pref_density_style',
    'portal_usage_freq',
    'operation_style',
    'ui_change_attitude',
    'preferred_menu_position',
    'comment',
    'submitted_at_iso'
  ];

  const computeStats = (vals: number[]) => {
    if (vals.length < 2) return null;
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (vals.length - 1);
    return { mean, sd: Math.sqrt(variance) };
  };
  const formatZ = (val: number, stats: { mean: number; sd: number } | null): string => {
    if (!stats) return '';
    if (stats.sd === 0) return '0.000';
    return ((val - stats.mean) / stats.sd).toFixed(3);
  };

  const easeStats = computeStats(session.evaluations.map(e => e.easeRating));
  const findStats = computeStats(
    session.evaluations
      .map(e => e.findabilityRating)
      .filter((v): v is number => typeof v === 'number')
  );
  const predStats = computeStats(
    session.evaluations
      .map(e => e.predictabilityRating)
      .filter((v): v is number => typeof v === 'number')
  );
  const natStats = computeStats(session.evaluations.map(e => e.naturalnessRating));
  const prefStats = computeStats(
    session.evaluations
      .map(e => e.preferenceRating)
      .filter((v): v is number => typeof v === 'number')
  );
  const meanStats = computeStats(session.evaluations.map(e => e.meanScore));

  const rows = session.evaluations.map(ev => {
    const spec = UI_CATALOG_MAP[ev.uiId];
    const domSnap = session.blockDomSummaries?.[ev.uiId];
    return [
      session.config.participantId,
      ev.blockIndex,
      ev.uiId,
      spec.name,
      spec.changeAxis ?? '',
      domSnap?.navToListRelation ?? '',
      domSnap?.listColumnCount ?? '',
      domSnap?.interactiveElementCount ?? '',
      domSnap?.navAreaRatio ?? '',
      domSnap?.meanItemAreaNorm ?? '',
      domSnap?.meanFontSizePx ?? '',
      domSnap?.meanBorderWidthPx ?? '',
      domSnap?.meanBorderRadiusPx ?? '',
      domSnap?.shadowedItemRatio ?? '',
      domSnap?.meanItemContrastRatio ?? '',
      domSnap?.navShiftDistPx ?? '',
      domSnap?.navShiftNorm ?? '',
      domSnap?.meanItemShiftPx ?? '',
      domSnap?.meanItemShiftNorm ?? '',
      domSnap?.meanItemShiftDyPx ?? '',
      domSnap?.meanItemAreaRatio ?? '',
      domSnap?.navRelationChanged === null || domSnap?.navRelationChanged === undefined
        ? ''
        : domSnap.navRelationChanged
          ? 1
          : 0,
      domSnap?.alignmentChangeRatio ?? '',
      domSnap?.alignmentEdgeChangeRatio ?? '',
      domSnap?.parentChildAlignChangeRatio ?? '',
      domSnap?.hiddenItemRatio ?? '',
      domSnap?.maxBackdropBlurPx ?? '',
      domSnap?.prevUiId ?? '',
      domSnap?.prevNavShiftDistPx ?? '',
      domSnap?.prevNavShiftNorm ?? '',
      domSnap?.prevMeanItemShiftPx ?? '',
      domSnap?.prevAlignmentChangeRatio ?? '',
      domSnap?.prevAlignmentEdgeChangeRatio ?? '',
      domSnap?.prevNavRelationChanged === null || domSnap?.prevNavRelationChanged === undefined
        ? ''
        : domSnap.prevNavRelationChanged
          ? 1
          : 0,
      ev.triggerMode,
      ev.revertedInBlock ? 1 : 0,
      ev.easeRating,
      ev.findabilityRating ?? '',
      ev.predictabilityRating ?? '',
      ev.controlRating ?? '',
      ev.preferenceRating ?? '',
      ev.naturalnessRating,
      ev.meanScore.toFixed(2),
      formatZ(ev.easeRating, easeStats),
      typeof ev.findabilityRating === 'number' ? formatZ(ev.findabilityRating, findStats) : '',
      typeof ev.predictabilityRating === 'number'
        ? formatZ(ev.predictabilityRating, predStats)
        : '',
      formatZ(ev.naturalnessRating, natStats),
      typeof ev.preferenceRating === 'number' ? formatZ(ev.preferenceRating, prefStats) : '',
      formatZ(ev.meanScore, meanStats),
      ev.adoptionDecision ?? '',
      (ev.impressionTags ?? []).join('|'),
      ev.triggerPerceptionNote ?? '',
      session.finalPreference?.preferredLayoutStyle ?? '',
      session.finalPreference?.preferredDensityStyle ?? '',
      session.finalPreference?.portalUsageFrequency ?? '',
      session.finalPreference?.operationStyle ?? '',
      session.finalPreference?.uiChangeAttitude ?? '',
      session.finalPreference?.preferredMenuPosition ?? '',
      ev.comment,
      ev.submittedAtIso
    ]
      .map(escapeCsvCell)
      .join(',');
  });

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
    const pureAdaptedLogs = logs.filter(
      r => r.displayedUiId === uiId && !r.revertedToBaseline && r.totalMs !== null
    );
    const pureAdaptedTimes = pureAdaptedLogs.map(r => r.totalMs as number);
    const pureAdaptedMeanMs =
      pureAdaptedTimes.length > 0
        ? Math.round(pureAdaptedTimes.reduce((a, b) => a + b, 0) / pureAdaptedTimes.length)
        : null;

    const firstActionValues = pureAdaptedLogs
      .map(r => r.firstActionLatencyMs)
      .filter((v): v is number => v !== null && v !== undefined);
    const meanFirstActionMs =
      firstActionValues.length > 0
        ? Math.round(firstActionValues.reduce((a, b) => a + b, 0) / firstActionValues.length)
        : null;

    const readTimeValues = logs
      .map(r => r.readTimeMs)
      .filter((v): v is number => v !== null && v !== undefined);
    const meanReadTimeMs =
      readTimeValues.length > 0
        ? Math.round(readTimeValues.reduce((a, b) => a + b, 0) / readTimeValues.length)
        : null;

    const meanMouseClicks =
      pureAdaptedLogs.length > 0
        ? Number(
            (
              pureAdaptedLogs.reduce(
                (acc, r) => acc + Math.max(r.totalMouseClicks ?? 0, r.navClicks + r.itemOpenClicks),
                0
              ) / pureAdaptedLogs.length
            ).toFixed(1)
          )
        : null;

    const meanMouseDistancePx =
      pureAdaptedLogs.length > 0
        ? Math.round(
            pureAdaptedLogs.reduce((acc, r) => acc + (r.mouseDistancePx ?? 0), 0) /
              pureAdaptedLogs.length
          )
        : null;

    const totalInstructionRechecks = logs.reduce(
      (acc, r) => acc + (r.instructionRecheckCount ?? 0),
      0
    );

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
      const highSubj = meanSubjective >= 3.0;
      if (faster && highSubj) divergenceLabel = '順当改善（高速・好感）';
      else if (faster && !highSubj) divergenceLabel = '主客乖離（速いが違和感）';
      else if (!faster && highSubj) divergenceLabel = '安心感先行（遅いが好感）';
      else divergenceLabel = '要除外・悪化（遅く低評価）';
    } else if (meanSubjective !== null) {
      divergenceLabel = meanSubjective >= 3.0 ? '高主観（比較U00なし）' : '低主観（比較U00なし）';
    }

    return {
      uiId,
      trialCount: logs.length,
      meanTotalMs,
      pureAdaptedMeanMs,
      meanFirstActionMs,
      meanReadTimeMs,
      meanMouseClicks,
      meanMouseDistancePx,
      totalInstructionRechecks,
      transitionTrialMs,
      settledMeanMs,
      deltaVsU00Ms,
      postTriggerMeanMs,
      preTriggerMeanMs,
      missPenaltyMs,
      totalErrors: logs.reduce(
        (acc, r) =>
          acc +
          r.archiveErrors +
          r.decoyClicks +
          (r.wrongItemSubmits ?? 0) +
          (r.wrongOptionSubmits ?? 0),
        0
      ),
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
    findabilityRating?: number | null;
    predictabilityRating?: number | null;
    controlRating?: number | null;
    preferenceRating?: number | null;
    naturalnessRating: number;
  },
  comment: string,
  triggerPerceptionNote?: string,
  extra?: {
    adoptionDecision?: AdoptionDecision;
    impressionTags?: string[];
    positiveTags?: string[];
    negativeTags?: string[];
    evaluationDurationMs?: number | null;
    surveyTelemetry?: SurveyTelemetry;
    isDebugSkipped?: boolean;
  }
): BlockEvaluation {
  const findabilityRating =
    typeof ratings.findabilityRating === 'number' ? ratings.findabilityRating : null;
  const predictabilityRating =
    typeof ratings.predictabilityRating === 'number' ? ratings.predictabilityRating : null;
  const preferenceRating =
    typeof ratings.preferenceRating === 'number' ? ratings.preferenceRating : null;
  const scoreItems = [
    ratings.easeRating,
    ...(findabilityRating !== null ? [findabilityRating] : []),
    ...(predictabilityRating !== null ? [predictabilityRating] : []),
    ...(preferenceRating !== null ? [preferenceRating] : []),
    ratings.naturalnessRating
  ];
  const meanScore = scoreItems.reduce((acc, v) => acc + v, 0) / scoreItems.length;

  return {
    blockIndex,
    uiId,
    triggerMode,
    revertedInBlock,
    easeRating: ratings.easeRating,
    findabilityRating,
    predictabilityRating,
    controlRating: ratings.controlRating ?? null,
    preferenceRating,
    naturalnessRating: ratings.naturalnessRating,
    meanScore,
    evaluationDurationMs: extra?.evaluationDurationMs ?? null,
    surveyTelemetry: extra?.surveyTelemetry,
    isDebugSkipped: extra?.isDebugSkipped,
    adoptionDecision: extra?.adoptionDecision,
    impressionTags: extra?.impressionTags,
    positiveTags: extra?.positiveTags,
    negativeTags: extra?.negativeTags,
    triggerPerceptionNote,
    comment,
    submittedAtIso: new Date().toISOString()
  };
}

/**
 * 1参加者＝1ファイルの単一 JSON 出力（分析用の派生指標＋Zスコア＋生マウス軌跡をすべて内包）
 */
export function buildCanonicalSessionExport(session: ExperimentSession) {
  const computeStats = (vals: number[]) => {
    if (vals.length < 2) return null;
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (vals.length - 1);
    return { mean, sd: Math.sqrt(variance) };
  };
  const calcZ = (val: number, stats: { mean: number; sd: number } | null): number | null => {
    if (!stats) return null;
    if (stats.sd === 0) return 0;
    return Number(((val - stats.mean) / stats.sd).toFixed(3));
  };

  const easeStats = computeStats(session.evaluations.map(e => e.easeRating));
  const findStats = computeStats(
    session.evaluations
      .map(e => e.findabilityRating)
      .filter((v): v is number => typeof v === 'number')
  );
  const predStats = computeStats(
    session.evaluations
      .map(e => e.predictabilityRating)
      .filter((v): v is number => typeof v === 'number')
  );
  const natStats = computeStats(session.evaluations.map(e => e.naturalnessRating));
  const prefStats = computeStats(
    session.evaluations
      .map(e => e.preferenceRating)
      .filter((v): v is number => typeof v === 'number')
  );
  const meanStats = computeStats(session.evaluations.map(e => e.meanScore));

  const trials = session.trialRecords.map(r => {
    const firstDomainLatencyMs =
      r.firstTargetDomainAtMs !== null
        ? Math.max(0, Math.round(r.firstTargetDomainAtMs - r.startedAtMs))
        : null;
    const decisionLatencyMs =
      r.firstTargetItemAtMs !== null
        ? Math.max(0, Math.round(r.firstTargetItemAtMs - r.startedAtMs))
        : null;
    const detailOperationMs =
      r.completedAtMs !== null && r.firstTargetItemAtMs !== null
        ? Math.max(0, Math.round(r.completedAtMs - r.firstTargetItemAtMs))
        : null;
    const mouseAvgSpeedPxS =
      r.totalMs && r.totalMs > 0 ? Math.round(((r.mouseDistancePx ?? 0) / r.totalMs) * 1000) : 0;
    const spec = UI_CATALOG_MAP[r.targetUiId];
    return {
      ...r,
      uiName: spec?.name ?? r.targetUiId,
      changeAxis: spec?.changeAxis ?? '',
      logTotalMs: r.totalMs && r.totalMs > 0 ? Number(Math.log(r.totalMs).toFixed(4)) : null,
      firstDomainLatencyMs,
      decisionLatencyMs,
      detailOperationMs,
      mouseAvgSpeedPxS
    };
  });

  const evaluations = session.evaluations.map(ev => {
    const spec = UI_CATALOG_MAP[ev.uiId];
    const domSnap = session.blockDomSummaries?.[ev.uiId] ?? null;
    return {
      ...ev,
      uiName: spec?.name ?? ev.uiId,
      changeAxis: spec?.changeAxis ?? '',
      zEase: calcZ(ev.easeRating, easeStats),
      zFindability:
        typeof ev.findabilityRating === 'number' ? calcZ(ev.findabilityRating, findStats) : null,
      zPredictability:
        typeof ev.predictabilityRating === 'number'
          ? calcZ(ev.predictabilityRating, predStats)
          : null,
      zNaturalness: calcZ(ev.naturalnessRating, natStats),
      zPreference:
        typeof ev.preferenceRating === 'number' ? calcZ(ev.preferenceRating, prefStats) : null,
      zMean: calcZ(ev.meanScore, meanStats),
      domSnapshot: domSnap
    };
  });

  const finishedIso = session.finishedAtIso ?? new Date().toISOString();
  const totalElapsedMs = Math.max(
    0,
    Math.round(new Date(finishedIso).getTime() - new Date(session.startedAtIso).getTime())
  );
  const debugSkippedTrialCount = session.trialRecords.filter(t => t.isDebugSkipped).length;
  const isDebugSkipped = Boolean(
    session.debugSkipped ||
      debugSkippedTrialCount > 0 ||
      session.evaluations.some(e => e.isDebugSkipped || e.comment === '[DEBUG_SKIP]') ||
      session.finalPreference?.isDebugSkipped ||
      session.finalPreference?.reasonNote === '[DEBUG_SKIP]'
  );

  return {
    session_id: `${session.config.participantId}_${session.startedAtIso}`,
    participant_id: session.config.participantId,
    schema_version: session.schemaVersion,
    is_debug_skipped: isDebugSkipped,
    debug_skipped_trial_count: debugSkippedTrialCount,
    williams_order_row: session.williamsOrderRow ?? null,
    consented_at_iso: session.consentedAtIso ?? null,
    started_at_iso: session.startedAtIso,
    finished_at_iso: finishedIso,
    total_elapsed_ms: totalElapsedMs,
    environment: session.environment ?? null,
    ui_order: session.uiOrder,
    final_preference: session.finalPreference ?? null,
    post_experiment_note: session.postExperimentNote ?? session.finalPreference?.reasonNote ?? '',
    ui_summaries: computeSummaryMetrics(session),
    dom_summaries: session.blockDomSummaries ?? {},
    evaluations,
    trials,
    config: session.config
  };
}
