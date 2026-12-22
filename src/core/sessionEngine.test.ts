import { describe, expect, it } from 'vitest';
import {
  EVALUATION_QUESTIONS,
  SCHEMA_VERSION,
  buildCanonicalSessionExport,
  buildEvaluationRecord,
  buildWilliamsLatinSquare,
  computeSummaryMetrics,
  createExperimentSession,
  createTrialRecord,
  evaluateOptionSubmit,
  exportEvaluationsCsv,
  exportTrialsCsv,
  generateBalancedUiOrder,
  logBackToList,
  logInstructionRecheck,
  logItemSelect,
  logNavClick,
  logRevertBaseline,
  markOperationStarted,
  mergeTelemetrySnapshot
} from './sessionEngine';
import { buildItemsForDomain } from '../data/domainTasks';

describe('Session Engine (X / Y / Z + Revert + Export)', () => {
  it('rotates and mirrors UI block order across participant IDs while preserving baseline u00', () => {
    const uis = ['u00', 'u01', 'u02', 'u07', 'u13'] as const;
    const p1 = generateBalancedUiOrder([...uis], 'P01');
    const p2 = generateBalancedUiOrder([...uis], 'P02');
    const p3 = generateBalancedUiOrder([...uis], 'P03');

    expect(p1[0]).toBe('u00');
    expect(p2[0]).toBe('u00');
    expect(new Set(p1).size).toBe(5);
    expect(p1).not.toEqual(p2);
    expect(p2).not.toEqual(p3);
  });

  it('generates an exact 18-row Williams Balanced Latin Square for 9 UIs and balances 3x3 row zones orthogonally', () => {
    const uis9 = ['u00', 'u02', 'u30', 'u32', 'u33', 'u34', 'u15', 'u26', 'u27'] as const;
    const square = buildWilliamsLatinSquare([...uis9]);
    expect(square).toHaveLength(18);

    // 各列（0..8番目）に全9 UIがちょうど2回ずつ出現
    for (let col = 0; col < 9; col++) {
      const counts = new Map<string, number>();
      for (const row of square) {
        counts.set(row[col], (counts.get(row[col]) ?? 0) + 1);
      }
      expect(counts.size).toBe(9);
      for (const cnt of counts.values()) {
        expect(cnt).toBe(2);
      }
    }

    // 全72通りの有向隣接ペア (A -> B, A != B) がちょうど2回ずつ出現
    const pairCounts = new Map<string, number>();
    for (const row of square) {
      for (let i = 0; i < row.length - 1; i++) {
        const key = `${row[i]}->${row[i + 1]}`;
        pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
      }
    }
    expect(pairCounts.size).toBe(72);
    for (const cnt of pairCounts.values()) {
      expect(cnt).toBe(2);
    }

    // 9 UI × 3問 + 練習3問 のセッションで全ブロックに上・中・下ゾーンとタスク3型が1回ずつ，全9ペアが3回ずつ
    const session = createExperimentSession({
      participantId: 'P05',
      seed: 'williams-9',
      enabledUiIds: [...uis9],
      trialsPerBlock: 3,
      practiceCount: 3,
      includeMissTrials: false,
      triggerMode: 'static',
      chromeMode: 'distinct-identities',
      baselineOrderMode: 'balanced-random'
    });
    expect(session.williamsOrderRow).toBe(4);
    expect(session.plannedTrials.filter(t => t.isPractice)).toHaveLength(3);
    const mainTrials = session.plannedTrials.filter(t => !t.isPractice);
    expect(mainTrials).toHaveLength(27);

    const cellCounts = new Map<string, number>();
    for (let b = 0; b < 9; b++) {
      const blockTrials = mainTrials.filter(t => t.blockIndex === b);
      expect(new Set(blockTrials.map(t => t.mission.taskType)).size).toBe(3);
      expect(new Set(blockTrials.map(t => t.mission.targetRowZone)).size).toBe(3);
      for (const tr of blockTrials) {
        const k = `${tr.mission.taskType}:${tr.mission.targetRowZone}`;
        cellCounts.set(k, (cellCounts.get(k) ?? 0) + 1);
      }
    }
    expect(cellCounts.size).toBe(9);
    for (const cnt of cellCounts.values()) {
      expect(cnt).toBe(3);
    }
  });

  it('implements Y history-triggered transition (Trial 0 baseline u00 -> Trial 1+ target UI) and post-trigger Z Miss', () => {
    const session = createExperimentSession({
      participantId: 'P04',
      seed: 'pilot-y',
      enabledUiIds: ['u00', 'u13'],
      trialsPerBlock: 3,
      practiceCount: 1,
      includeMissTrials: true,
      triggerMode: 'history-triggered',
      chromeMode: 'distinct-identities'
    });

    const adaptiveBlockTrials = session.plannedTrials.filter(
      t => !t.isPractice && t.targetUiId === 'u13'
    );
    expect(adaptiveBlockTrials).toHaveLength(3);

    // 試行0は必ず基準 u00 で観測開始（isHit: true），試行1以降は u13 へ動的遷移
    expect(adaptiveBlockTrials[0].initialDisplayUiId).toBe('u00');
    expect(adaptiveBlockTrials[0].isPostTrigger).toBe(false);
    expect(adaptiveBlockTrials[0].isHit).toBe(true);

    expect(adaptiveBlockTrials[1].initialDisplayUiId).toBe('u13');
    expect(adaptiveBlockTrials[1].isPostTrigger).toBe(true);
    expect(adaptiveBlockTrials.slice(1).some(t => !t.isHit)).toBe(true); // Z: Miss は発動後（t>=1）へ配置

    // ミックスA均等3型：1ブロック3試行に compare-pick, slot-match, open-branch が1問ずつ入る
    const blockTypes = new Set(adaptiveBlockTrials.map(t => t.mission.taskType));
    expect(blockTypes.size).toBe(3);

    expect(adaptiveBlockTrials[2].initialDisplayUiId).toBe('u13');
    expect(adaptiveBlockTrials[2].canRevert).toBe(true);
  });

  it('logs full objective telemetry (read time, first-action latency, mouse clicks/distance, rechecks, revert) and CSV exports', () => {
    const session = createExperimentSession({
      participantId: 'P09',
      seed: 'telemetry',
      enabledUiIds: ['u00', 'u11'],
      trialsPerBlock: 3,
      practiceCount: 0,
      includeMissTrials: true,
      triggerMode: 'static',
      chromeMode: 'controlled-neutral'
    });

    const u11Block = session.plannedTrials.filter(t => t.targetUiId === 'u11');
    for (const trial of u11Block) {
      let rec = createTrialRecord(trial, 'controlled-neutral', 1000);
      rec = markOperationStarted(rec, trial, 2200);
      rec = logNavClick(rec, trial, trial.mission.domain, 2700);
      const items = buildItemsForDomain(trial.mission, trial.mission.domain, `run-${trial.globalIndex}`);
      const wrongItem = items.find(i => i.id !== trial.mission.targetItemId)!;
      const target = items.find(i => i.id === trial.mission.targetItemId)!;

      rec = logItemSelect(rec, trial, wrongItem, 3100);
      rec = logBackToList(rec);
      rec = logInstructionRecheck(rec);
      const wrongRes = evaluateOptionSubmit(rec, trial, wrongItem, wrongItem.options[0], 3300);
      expect(wrongRes.correct).toBe(false);
      expect(wrongRes.reason).toBe('wrong_item');
      rec = wrongRes.updatedRecord;

      if (trial.withinBlockIndex === 2) {
        rec = logRevertBaseline(rec, 3600);
      }
      rec = logItemSelect(rec, trial, target, 4200, { shortcut: trial.withinBlockIndex !== 2 });
      rec = mergeTelemetrySnapshot(rec, {
        totalMouseClicks: 6,
        mouseDistancePx: 1480.4,
        mouseDirectionChanges: 4,
        scrollEventCount: 2,
        scrollDistancePx: 320,
        keyPressCount: 0,
        hesitationPauseCount: 1,
        maxPauseMs: 1750,
        optionChangeClicks: 2,
        firstActionAtMs: 2650
      });
      const res = evaluateOptionSubmit(rec, trial, target, trial.mission.targetOption, 5200);
      expect(res.correct).toBe(true);
      session.trialRecords.push(res.updatedRecord);
    }

    const evalRec = buildEvaluationRecord(
      1,
      'u11',
      'static',
      true,
      {
        easeRating: 3,
        findabilityRating: 4,
        preferenceRating: 3,
        naturalnessRating: 2
      },
      '押し下げが気になった'
    );
    session.evaluations.push(evalRec);

    const summaries = computeSummaryMetrics(session);
    const u11Summary = summaries.find(s => s.uiId === 'u11')!;
    expect(u11Summary.trialCount).toBe(3);
    expect(u11Summary.meanTotalMs).toBe(3000);
    expect(u11Summary.meanReadTimeMs).toBe(1200);
    expect(u11Summary.meanFirstActionMs).toBe(500);
    expect(u11Summary.meanMouseClicks).toBe(6);
    expect(u11Summary.meanMouseDistancePx).toBe(1480);
    expect(u11Summary.totalInstructionRechecks).toBe(3);
    expect(u11Summary.totalErrors).toBeGreaterThanOrEqual(6);
    expect(u11Summary.reverted).toBe(true);
    expect(u11Summary.meanSubjective).toBe(3);

    const csv = exportTrialsCsv(session);
    expect(csv).toContain('task_type');
    expect(csv).toContain('read_time_ms');
    expect(csv).toContain('first_action_latency_ms');
    expect(csv).toContain('total_mouse_clicks');
    expect(csv).toContain('mouse_distance_px');
    expect(csv).toContain('hesitation_pause_count');
    expect(csv).toContain('instruction_rechecks');
    expect(csv).toContain('reverted_to_baseline');
    expect(exportEvaluationsCsv(session)).toContain('押し下げが気になった');
  });

  it('separates pureAdaptedMeanMs, transitionTrialMs (t=1), settledMeanMs (t>=2), deltaVsU00Ms and divergenceLabel', () => {
    const session = createExperimentSession({
      participantId: 'P02',
      seed: 'divergence-check',
      enabledUiIds: ['u00', 'u13'],
      trialsPerBlock: 3,
      practiceCount: 0,
      includeMissTrials: false,
      triggerMode: 'history-triggered',
      chromeMode: 'controlled-neutral'
    });

    const u00Block = session.plannedTrials.filter(t => t.targetUiId === 'u00');
    const u13Block = session.plannedTrials.filter(t => t.targetUiId === 'u13');

    // u00 baseline: 4000ms per trial
    for (const trial of u00Block) {
      let rec = createTrialRecord(trial, 'controlled-neutral', 1000);
      const items = buildItemsForDomain(trial.mission, trial.mission.domain, `b-${trial.globalIndex}`);
      const target = items.find(i => i.id === trial.mission.targetItemId)!;
      rec = logItemSelect(rec, trial, target, 3000);
      session.trialRecords.push(evaluateOptionSubmit(rec, trial, target, trial.mission.targetOption, 5000).updatedRecord);
    }

    // u13 block: t=0 is u00 (5000ms), t=1 shock is u13 (2500ms), t=2 settled is u13 (1500ms)
    const durations = [5000, 2500, 1500];
    u13Block.forEach((trial, idx) => {
      let rec = createTrialRecord(trial, 'controlled-neutral', 1000);
      const items = buildItemsForDomain(trial.mission, trial.mission.domain, `a-${trial.globalIndex}`);
      const target = items.find(i => i.id === trial.mission.targetItemId)!;
      rec = logItemSelect(rec, trial, target, 1500);
      session.trialRecords.push(
        evaluateOptionSubmit(rec, trial, target, trial.mission.targetOption, 1000 + durations[idx]).updatedRecord
      );
    });

    session.evaluations.push(
      buildEvaluationRecord(0, 'u00', 'static', false, {
        easeRating: 4, findabilityRating: 4, controlRating: 5, preferenceRating: 4, naturalnessRating: 5
      }, ''),
      buildEvaluationRecord(1, 'u13', 'history-triggered', false, {
        easeRating: 2, findabilityRating: 3, controlRating: 2, preferenceRating: 2, naturalnessRating: 2
      }, '項目が隠れて不安')
    );

    const summaries = computeSummaryMetrics(session);
    const u13 = summaries.find(s => s.uiId === 'u13')!;
    expect(u13.pureAdaptedMeanMs).toBe(2000);
    expect(u13.transitionTrialMs).toBe(2500);
    expect(u13.settledMeanMs).toBe(1500);
    expect(u13.deltaVsU00Ms).toBe(-2000);
    expect(u13.divergenceLabel).toBe('主客乖離（速いが違和感）');
    expect(exportTrialsCsv(session)).toContain('instruction_mode');
    expect(exportTrialsCsv(session)).toContain('decision_latency_ms');
    expect(exportTrialsCsv(session)).toContain('initial_domain');
    expect(exportTrialsCsv(session)).toContain('domain_tab_distance');
    expect(exportTrialsCsv(session)).toContain('log_total_ms');
    const evalCsv = exportEvaluationsCsv(session);
    expect(evalCsv).toContain('z_ease');
    expect(evalCsv).toContain('z_mean');
    expect(evalCsv).toContain('0.707');
    expect(evalCsv).toContain('-0.707');
  });

  it('guarantees initialDomain !== targetDomain and balances all 4 non-target offsets across 27 main trials', () => {
    const uis9 = ['u00', 'u02', 'u30', 'u32', 'u33', 'u34', 'u15', 'u26', 'u27'] as const;
    const domainOrder = ['announcements', 'courses', 'submissions', 'evaluations', 'alerts'];
    const session = createExperimentSession({
      participantId: 'P03',
      seed: 'init-domain-balance',
      enabledUiIds: [...uis9],
      trialsPerBlock: 3,
      practiceCount: 3,
      includeMissTrials: false,
      triggerMode: 'static',
      chromeMode: 'distinct-identities',
      baselineOrderMode: 'balanced-random'
    });

    const offsetCounts = new Map<number, number>();
    for (const tr of session.plannedTrials) {
      expect(tr.initialDomain).toBeDefined();
      expect(tr.initialDomain).not.toBe(tr.mission.domain);
      if (tr.isPractice) {
        expect(tr.targetUiId).toBe('u01');
        expect(tr.initialDisplayUiId).toBe('u01');
      }
      if (!tr.isPractice) {
        const tIdx = domainOrder.indexOf(tr.mission.domain);
        const iIdx = domainOrder.indexOf(tr.initialDomain!);
        const offset = (iIdx - tIdx + 5) % 5;
        expect(offset).toBeGreaterThanOrEqual(1);
        expect(offset).toBeLessThanOrEqual(4);
        offsetCounts.set(offset, (offsetCounts.get(offset) ?? 0) + 1);
      }
    }
    expect(offsetCounts.size).toBe(4);
    for (const cnt of offsetCounts.values()) {
      expect(cnt).toBeGreaterThanOrEqual(6);
      expect(cnt).toBeLessThanOrEqual(7);
    }
  });

  it('prevents duplicate target domains within any 3-trial main block even when practiceCount is 2', () => {
    const uis9 = ['u00', 'u02', 'u30', 'u32', 'u33', 'u34', 'u15', 'u26', 'u27'] as const;
    const session = createExperimentSession({
      participantId: '8QWTT9',
      seed: 'practice2-domain-check',
      enabledUiIds: [...uis9],
      trialsPerBlock: 3,
      practiceCount: 2,
      includeMissTrials: false,
      triggerMode: 'static',
      chromeMode: 'distinct-identities',
      baselineOrderMode: 'balanced-random'
    });

    const practiceTrials = session.plannedTrials.filter(t => t.isPractice);
    expect(practiceTrials).toHaveLength(2);
    expect(new Set(practiceTrials.map(t => t.mission.domain)).size).toBe(2);

    const mainTrials = session.plannedTrials.filter(t => !t.isPractice);
    expect(mainTrials).toHaveLength(27);
    for (let b = 0; b < 9; b++) {
      const blockTrials = mainTrials.filter(t => t.blockIndex === b);
      expect(blockTrials).toHaveLength(3);
      expect(new Set(blockTrials.map(t => t.mission.domain)).size).toBe(3);
      expect(new Set(blockTrials.map(t => t.mission.taskType)).size).toBe(3);
      expect(new Set(blockTrials.map(t => t.mission.targetRowZone)).size).toBe(3);
    }
  });

  it('builds a unified JSON-only canonical export with raw telemetry, optimal mouse efficiency, and z-scored evaluations', () => {
    const session = createExperimentSession({
      participantId: 'P12',
      seed: 'canonical-json',
      enabledUiIds: ['u00', 'u33'],
      trialsPerBlock: 1,
      practiceCount: 0,
      includeMissTrials: false,
      triggerMode: 'static',
      chromeMode: 'distinct-identities'
    });
    session.environment = {
      userAgent: 'TestAgent/1.0',
      platform: 'Win32',
      devicePixelRatio: 1,
      screenWidth: 1920,
      screenHeight: 1080,
      viewportWidth: 1920,
      viewportHeight: 1080,
      maxTouchPoints: 0,
      pointerTypesUsed: ['mouse']
    };

    for (const trial of session.plannedTrials) {
      let rec = createTrialRecord(trial, 'distinct-identities', 1000, 'accuracy-priority', 850);
      const items = buildItemsForDomain(trial.mission, trial.mission.domain, `c-${trial.globalIndex}`);
      const target = items.find(i => i.id === trial.mission.targetItemId)!;
      rec = logNavClick(rec, trial, trial.mission.domain, 1500);
      rec = logItemSelect(rec, trial, target, 2200);
      rec = mergeTelemetrySnapshot(rec, {
        totalMouseClicks: 4,
        mouseDistancePx: 1200,
        mouseDirectionChanges: 3,
        scrollEventCount: 0,
        scrollDistancePx: 0,
        keyPressCount: 0,
        hesitationPauseCount: 0,
        maxPauseMs: 600,
        optionChangeClicks: 1,
        firstActionAtMs: 1450,
        itemHoverCount: 3,
        uniqueItemsHovered: 2,
        pointerTypesUsed: ['mouse'],
        startClickPos: [960, 540],
        optimalMouseDistancePx: 960,
        mousePathEfficiencyRatio: 1.25,
        maxDeviationPx: 42,
        pointerTrajectory: [[0, 960, 540], [500, 400, 200]],
        clickEvents: [
          {
            tMs: 500,
            x: 400,
            y: 200,
            pointerType: 'mouse',
            targetRole: 'nav',
            targetKey: 'courses',
            targetLabel: '受講科目'
          }
        ]
      });
      session.trialRecords.push(
        evaluateOptionSubmit(rec, trial, target, trial.mission.targetOption, 3500).updatedRecord
      );
    }

    session.evaluations.push(
      buildEvaluationRecord(0, 'u00', 'static', false, {
        easeRating: 3, findabilityRating: 3, controlRating: 3, preferenceRating: 3, naturalnessRating: 3
      }, '', undefined, { evaluationDurationMs: 4200 }),
      buildEvaluationRecord(1, 'u33', 'static', false, {
        easeRating: 5, findabilityRating: 5, controlRating: 5, preferenceRating: 5, naturalnessRating: 5
      }, '', undefined, { evaluationDurationMs: 3800 })
    );

    const payload = buildCanonicalSessionExport(session);
    expect(payload.schema_version).toBe('2026.12-adaptive-studio-v20');
    expect('trials_csv' in payload).toBe(false);
    expect('evaluations_csv' in payload).toBe(false);
    expect(payload.environment?.viewportWidth).toBe(1920);
    expect(payload.trials).toHaveLength(2);
    expect(payload.trials[0].readyWaitMs).toBe(850);
    expect(payload.trials[0].optimalMouseDistancePx).toBe(960);
    expect(payload.trials[0].mousePathEfficiencyRatio).toBe(1.25);
    expect(payload.trials[0].pointerTrajectory).toHaveLength(2);
    expect(payload.trials[0].clickEvents).toHaveLength(1);
    expect(payload.trials[0].logTotalMs).not.toBeNull();
    expect(payload.evaluations).toHaveLength(2);
    expect(payload.evaluations[0].evaluationDurationMs).toBe(4200);
    expect(payload.evaluations[0].zMean).toBe(-0.707);
    expect(payload.evaluations[1].zMean).toBe(0.707);
  });

  it('disables canRevert in static mode (M1), covers all 3 task types in 3-trial practice (S1), and orthogonally balances option slots 1/2/3 via 3x3x3 MOLS (S2)', () => {
    const uis9 = ['u00', 'u02', 'u30', 'u32', 'u33', 'u34', 'u15', 'u26', 'u27'] as const;
    const session = createExperimentSession({
      participantId: 'P07',
      seed: 'mols-3x3x3',
      enabledUiIds: [...uis9],
      trialsPerBlock: 3,
      practiceCount: 3,
      includeMissTrials: false,
      triggerMode: 'static',
      chromeMode: 'distinct-identities',
      baselineOrderMode: 'balanced-random'
    });

    // S1: 練習3問で全3タスク型・全3行ゾーン・全3選択肢スロットを網羅
    const practice = session.plannedTrials.filter(t => t.isPractice);
    expect(practice).toHaveLength(3);
    expect(new Set(practice.map(t => t.mission.taskType)).size).toBe(3);
    expect(new Set(practice.map(t => t.mission.targetRowZone)).size).toBe(3);
    expect(new Set(practice.map(t => t.mission.targetOptionSlot)).size).toBe(3);

    // M1: static モードでは全本番試行で canRevert === false
    const main = session.plannedTrials.filter(t => !t.isPractice);
    expect(main.every(t => t.canRevert === false)).toBe(true);

    // S2: 3x3x3 相互直交ラテン方格（各ブロックで選択肢スロット 1,2,3 各1回，全ペア各3回，かつ実際の項目配列で全8項目同順・厳密一致）
    const typeOptCounts = new Map<string, number>();
    const zoneOptCounts = new Map<string, number>();
    for (let b = 0; b < 9; b++) {
      const blockTrials = main.filter(t => t.blockIndex === b);
      expect(new Set(blockTrials.map(t => t.mission.targetOptionSlot)).size).toBe(3);
      for (const tr of blockTrials) {
        const slot = tr.mission.targetOptionSlot!;
        typeOptCounts.set(`${tr.mission.taskType}:${slot}`, (typeOptCounts.get(`${tr.mission.taskType}:${slot}`) ?? 0) + 1);
        zoneOptCounts.set(`${tr.mission.targetRowZone}:${slot}`, (zoneOptCounts.get(`${tr.mission.targetRowZone}:${slot}`) ?? 0) + 1);

        const items = buildItemsForDomain(tr.mission, tr.mission.domain, `check-${tr.globalIndex}`);
        // 全8項目で選択肢の並び順が一致し，かつ targetOption が正確に slot 番目にある
        const firstOrder = items[0].options.join('|');
        for (const item of items) {
          expect(item.options.join('|')).toBe(firstOrder);
          expect(item.options[slot]).toBe(tr.mission.targetOption);
        }
      }
    }
    expect(typeOptCounts.size).toBe(9);
    for (const c of typeOptCounts.values()) expect(c).toBe(3);
    expect(zoneOptCounts.size).toBe(9);
    for (const c of zoneOptCounts.values()) expect(c).toBe(3);
  });

  it('flags is_debug_skipped cleanly only when debug skips occur and preserves survey mouse/hesitation telemetry', () => {
    const cleanSession = createExperimentSession({
      participantId: 'P21',
      seed: 'clean-vs-skip',
      enabledUiIds: ['u00', 'u30'],
      trialsPerBlock: 1,
      practiceCount: 0,
      includeMissTrials: false,
      triggerMode: 'static',
      chromeMode: 'distinct-identities'
    });
    const cleanEval = buildEvaluationRecord(
      0,
      'u00',
      'static',
      false,
      { easeRating: 4, findabilityRating: 4, preferenceRating: 4, naturalnessRating: 4 },
      '',
      undefined,
      {
        evaluationDurationMs: 5100,
        surveyTelemetry: {
          durationMs: 5100,
          mouseDistancePx: 640,
          mouseDirectionChanges: 4,
          hesitationPauseCount: 1,
          maxPauseMs: 1450,
          clickCount: 6,
          answerChangeCount: 1,
          answerChangeTrace: [{ tMs: 2100, question: 'easeRating', from: '3', to: '4' }],
          pointerTrajectory: [[0, 400, 300], [100, 460, 320]]
        }
      }
    );
    cleanSession.evaluations.push(cleanEval);
    cleanSession.finalPreference = {
      favoriteUiId: 'u30',
      fastestUiId: 'u30',
      easiestUiId: 'u30',
      hardestUiId: 'u00',
      finalSurveyDurationMs: 12400,
      surveyTelemetry: {
        durationMs: 12400,
        mouseDistancePx: 2150,
        mouseDirectionChanges: 9,
        hesitationPauseCount: 2,
        maxPauseMs: 1850,
        clickCount: 14,
        answerChangeCount: 2,
        answerChangeTrace: [{ tMs: 3200, question: 'Q1_favorite', from: 'u00', to: 'u30' }],
        zoomCount: 1,
        zoomedUiIds: ['u30'],
        hoveredUiCount: 5,
        uniqueUisHovered: 2,
        hoverTrace: [{ tMs: 1400, uiId: 'u30', source: 'gallery' }],
        pointerTrajectory: [[0, 300, 200], [100, 980, 340]]
      },
      reasonNote: '',
      submittedAtIso: new Date().toISOString()
    };

    const cleanExport = buildCanonicalSessionExport(cleanSession);
    expect(cleanExport.is_debug_skipped).toBe(false);
    expect(cleanExport.debug_skipped_trial_count).toBe(0);
    expect(cleanExport.evaluations[0].surveyTelemetry?.answerChangeCount).toBe(1);
    expect(cleanExport.evaluations[0].controlRating).toBeNull();
    expect(cleanExport.evaluations[0].predictabilityRating).toBeNull();
    expect(cleanExport.final_preference?.finalSurveyDurationMs).toBe(12400);
    expect(cleanExport.final_preference?.surveyTelemetry?.zoomCount).toBe(1);

    // デバッグスキップが入った場合は確実に true になりファイル名 debug_skip_ 分離対象となる
    const skippedSession = {
      ...cleanSession,
      debugSkipped: true,
      trialRecords: [
        {
          ...createTrialRecord(cleanSession.plannedTrials[0], 'distinct-identities', 1000),
          completedAtMs: 1000,
          totalMs: 0,
          isDebugSkipped: true
        }
      ]
    };
    const skippedExport = buildCanonicalSessionExport(skippedSession);
    expect(skippedExport.is_debug_skipped).toBe(true);
    expect(skippedExport.debug_skipped_trial_count).toBe(1);
  });

  it('exports extended DOM self features, full Alignment Graph diffs, and sequential previous-UI transition diffs in CSV and JSON', () => {
    const session = createExperimentSession({
      participantId: 'P07',
      seed: 'dom-alg-export',
      enabledUiIds: ['u00', 'u26'],
      trialsPerBlock: 1,
      practiceCount: 0,
      includeMissTrials: false,
      triggerMode: 'static',
      chromeMode: 'distinct-identities',
      baselineOrderMode: 'fixed-first'
    });

    session.blockDomSummaries = {
      u26: {
        uiId: 'u26',
        blockIndex: 1,
        capturedAtIso: '2026-12-17T00:00:00.000Z',
        viewportWidth: 1280,
        viewportHeight: 800,
        navToListRelation: 'A',
        navToListAlignedEdges: ['LE', 'RE'],
        navParentAlign: ['CJ', 'TJ'],
        listParentAlign: ['CJ', 'TJ'],
        navAreaRatio: 0.082,
        listAreaRatio: 0.612,
        listColumnCount: 2,
        visibleItemCount: 6,
        inViewportItemCount: 6,
        interactiveElementCount: 14,
        meanItemWidthPx: 480,
        meanItemHeightPx: 148,
        meanItemAreaNorm: 0.0694,
        meanFontSizePx: 17,
        meanBorderWidthPx: 1,
        meanBorderRadiusPx: 16,
        shadowedItemRatio: 1,
        meanItemContrastRatio: 12.4,
        minItemOpacity: 1,
        maxBackdropBlurPx: 16,
        hasBannerInsert: false,
        navShiftDistPx: 590.2,
        navShiftNorm: 0.391,
        navItemMeanShiftPx: 412.5,
        meanItemShiftPx: 142.3,
        meanItemShiftNorm: 0.094,
        meanItemShiftDyPx: -34.2,
        maxItemShiftPx: 210.4,
        meanItemAreaRatio: 1.08,
        navRelationChanged: true,
        alignmentChangeRatio: 0.2,
        alignmentEdgeChangeRatio: 0.4,
        parentChildAlignChangeRatio: 0.25,
        hiddenItemRatio: 0,
        outOfViewportAddedCount: 0,
        prevUiId: 'u00',
        prevNavShiftDistPx: 590.2,
        prevNavShiftNorm: 0.391,
        prevMeanItemShiftPx: 142.3,
        prevMeanItemShiftNorm: 0.094,
        prevAlignmentChangeRatio: 0.2,
        prevAlignmentEdgeChangeRatio: 0.4,
        prevParentChildAlignChangeRatio: 0.25,
        prevNavRelationChanged: true,
        prevHiddenDelta: 0,
        alignmentGraph: {
          viewport: { w: 1280, h: 800 },
          navToList: { relation: 'A', alignedEdges: ['LE', 'RE'] },
          nodes: [{ id: 'nav', x: 40, y: 12, w: 1200, h: 68, visibleInViewport: true, opacity: 1, parentAlign: ['CJ', 'TJ'] }],
          siblingEdges: [{ from: 'slot-0', to: 'slot-1', relation: 'L', alignedEdges: ['TE', 'BE'] }]
        }
      }
    };

    const u26Trial = session.plannedTrials.find(t => t.targetUiId === 'u26')!;
    const rec = createTrialRecord(u26Trial, 'distinct-identities', 1000);
    rec.completedAtMs = 4500;
    rec.totalMs = 3500;
    session.trialRecords.push(rec);
    session.evaluations.push(
      buildEvaluationRecord(1, 'u26', 'static', false, {
        easeRating: 4,
        findabilityRating: 4,
        controlRating: 4,
        preferenceRating: 5,
        naturalnessRating: 4
      }, '')
    );

    const trialsCsv = exportTrialsCsv(session);
    const trialLines = trialsCsv.replace(/^\uFEFF/, '').split('\n');
    const trialHeaders = trialLines[0].split(',');
    const trialValues = trialLines[1].split(',');
    expect(trialHeaders.length).toBe(trialValues.length);
    const trialMap = Object.fromEntries(trialHeaders.map((h, i) => [h, trialValues[i]]));
    expect(trialMap.dom_list_columns).toBe('2');
    expect(trialMap.dom_contrast_ratio).toBe('12.4');
    expect(trialMap.dom_nav_shift_px).toBe('590.2');
    expect(trialMap.dom_nav_shift_norm).toBe('0.391');
    expect(trialMap.dom_nav_relation_changed).toBe('1');
    expect(trialMap.dom_align_edge_change_ratio).toBe('0.4');
    expect(trialMap.dom_pc_align_change_ratio).toBe('0.25');
    expect(trialMap.prev_ui_id).toBe('u00');
    expect(trialMap.prev_dom_align_edge_change_ratio).toBe('0.4');
    expect(trialMap.prev_dom_nav_relation_changed).toBe('1');

    const evalCsv = exportEvaluationsCsv(session);
    const evalLines = evalCsv.replace(/^\uFEFF/, '').split('\n');
    const evalHeaders = evalLines[0].split(',');
    const evalValues = evalLines[1].split(',');
    expect(evalHeaders.length).toBe(evalValues.length);
    const evalMap = Object.fromEntries(evalHeaders.map((h, i) => [h, evalValues[i]]));
    expect(evalMap.dom_list_columns).toBe('2');
    expect(evalMap.dom_pc_align_change_ratio).toBe('0.25');
    expect(evalMap.prev_dom_nav_shift_px).toBe('590.2');
    expect(evalMap.dom_contrast_ratio).toBe('12.4');
    expect(evalMap.trigger_mode).toBe('static');

    const canonical = buildCanonicalSessionExport(session);
    expect(canonical.dom_summaries.u26?.alignmentGraph?.siblingEdges).toHaveLength(1);
    expect(canonical.dom_summaries.u26?.prevUiId).toBe('u00');
  });

  it('records 3-item evaluation with 5-level scaleLabels, block comment, zPredictability, impressionTags, and v20 final survey fields', () => {
    expect(SCHEMA_VERSION).toBe('2026.12-adaptive-studio-v20');
    expect(EVALUATION_QUESTIONS.map(q => q.key)).toEqual([
      'easeRating',
      'predictabilityRating',
      'naturalnessRating'
    ]);
    expect(EVALUATION_QUESTIONS[0].label).toContain('手順のスムーズさ');
    expect(EVALUATION_QUESTIONS[0].scaleLabels).toEqual([
      '非常に手間',
      '少し手間',
      'どちらでもない',
      'ほぼスムーズ',
      '非常にスムーズ'
    ]);
    for (const q of EVALUATION_QUESTIONS) {
      expect(q.scaleLabels).toHaveLength(5);
    }
    const session = createExperimentSession({
      participantId: 'P09',
      seed: 'v20-survey',
      enabledUiIds: ['u00', 'u30'],
      trialsPerBlock: 1,
      practiceCount: 0,
      includeMissTrials: false,
      triggerMode: 'static',
      chromeMode: 'distinct-identities'
    });
    session.finalPreference = {
      favoriteUiId: 'u30',
      fastestUiId: 'u30',
      easiestUiId: 'u30',
      hardestUiId: 'u00',
      operationStyle: 'accuracy',
      uiChangeAttitude: 'neutral',
      preferredMenuPosition: 'left',
      portalUsageFrequency: 'daily',
      reasonNote: '',
      submittedAtIso: '2026-12-21T00:00:00.000Z'
    };
    session.evaluations.push(
      buildEvaluationRecord(
        0,
        'u00',
        'static',
        false,
        {
          easeRating: 4,
          predictabilityRating: 1,
          naturalnessRating: 4
        },
        '左メニューが遠い',
        undefined,
        {
          adoptionDecision: 'keep-with-guide',
          impressionTags: ['メニューの位置', '色・見やすさ'],
          positiveTags: [],
          negativeTags: []
        }
      ),
      buildEvaluationRecord(
        1,
        'u30',
        'static',
        false,
        {
          easeRating: 4,
          predictabilityRating: 4,
          naturalnessRating: 4
        },
        '',
        undefined,
        { adoptionDecision: 'keep' }
      )
    );

    const payload = buildCanonicalSessionExport(session);
    expect(payload.evaluations[0].findabilityRating).toBeNull();
    expect(payload.evaluations[0].zFindability).toBeNull();
    expect(payload.evaluations[0].preferenceRating).toBeNull();
    expect(payload.evaluations[0].zPreference).toBeNull();
    expect(payload.evaluations[0].meanScore).toBeCloseTo(3.0, 5);
    expect(payload.evaluations[1].meanScore).toBeCloseTo(4.0, 5);
    expect(payload.evaluations[0].predictabilityRating).toBe(1);
    expect(payload.evaluations[0].zPredictability).toBe(-0.707);
    expect(payload.evaluations[1].zPredictability).toBe(0.707);
    expect(payload.evaluations[0].adoptionDecision).toBe('keep-with-guide');

    const csvLines = exportEvaluationsCsv(session).replace(/^\uFEFF/, '').split('\n');
    const headers = csvLines[0].split(',');
    const row0 = Object.fromEntries(headers.map((h, i) => [h, csvLines[1].split(',')[i]]));
    expect(headers.length).toBe(csvLines[1].split(',').length);
    expect(row0.findability_rating).toBe('');
    expect(row0.z_findability).toBe('');
    expect(row0.preference_rating).toBe('');
    expect(row0.z_preference).toBe('');
    expect(row0.predictability_rating).toBe('1');
    expect(row0.z_predictability).toBe('-0.707');
    expect(row0.adoption_decision).toBe('keep-with-guide');
    expect(row0.impression_tags).toBe('メニューの位置|色・見やすさ');
    expect(row0.operation_style).toBe('accuracy');
    expect(row0.ui_change_attitude).toBe('neutral');
    expect(row0.preferred_menu_position).toBe('left');
    expect(row0.portal_usage_freq).toBe('daily');
    expect(row0.comment).toBe('左メニューが遠い');
  });
});
