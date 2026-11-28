import { describe, expect, it } from 'vitest';
import {
  buildEvaluationRecord,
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

      if (trial.canRevert) {
        rec = logRevertBaseline(rec, 3600);
      }
      rec = logItemSelect(rec, trial, target, 4200, { shortcut: !trial.canRevert });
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
        easeRating: 5, findabilityRating: 5, controlRating: 6, preferenceRating: 5, naturalnessRating: 6
      }, ''),
      buildEvaluationRecord(1, 'u13', 'history-triggered', false, {
        easeRating: 3, findabilityRating: 4, controlRating: 2, preferenceRating: 2, naturalnessRating: 2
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
  });
});
