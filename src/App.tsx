import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  RefreshCw,
  SlidersHorizontal
} from 'lucide-react';
import { AnalyticsView } from './components/AnalyticsView';
import { CornerMissionWidget } from './components/CornerMissionWidget';
import { EvaluationSheet } from './components/EvaluationSheet';
import { StudioWorkbench } from './components/StudioWorkbench';
import { AdaptiveStageRouter } from './components/uis/AdaptiveStageRouter';
import {
  SCHEMA_VERSION,
  createExperimentSession,
  createTrialRecord,
  evaluateOptionSubmit,
  logItemSelect,
  logMissionToggle,
  logNavClick,
  logRevertBaseline
} from './core/sessionEngine';
import {
  buildAllItemsSnapshot,
  buildItemsForDomain,
  buildMissionForSlot
} from './data/domainTasks';
import { UI_CATALOG, UI_CATALOG_MAP } from './data/uiCatalog';
import type {
  BlockEvaluation,
  ChromeMode,
  DomainAreaId,
  ExperimentConfig,
  ExperimentSession,
  TrialRecord,
  UiVariantId,
  WorkItem
} from './types/experiment';

type AppStage = 'workbench' | 'gallery' | 'experiment' | 'evaluation' | 'analytics';

const STORAGE_KEY = 'adaptive-ui-studio-session-v6';
const CONFIG_STORAGE_KEY = 'adaptive-ui-studio-draft-config-v5';

const DEFAULT_CONFIG: ExperimentConfig = {
  participantId: 'P01',
  seed: 'study3-dissertation-2026',
  enabledUiIds: UI_CATALOG.map(spec => spec.id),
  trialsPerBlock: 4,
  practiceCount: 2,
  includeMissTrials: true,
  triggerMode: 'history-triggered',
  chromeMode: 'controlled-neutral',
  instructionMode: 'accuracy-priority',
  baselineOrderMode: 'balanced-random'
};

function loadSavedDraftConfig(): ExperimentConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<ExperimentConfig>;
    const validSet = new Set<string>(UI_CATALOG.map(u => u.id));
    const filteredIds = Array.isArray(parsed.enabledUiIds)
      ? parsed.enabledUiIds.filter((id): id is UiVariantId => validSet.has(id))
      : DEFAULT_CONFIG.enabledUiIds;

    return {
      participantId:
        typeof parsed.participantId === 'string' && parsed.participantId.trim()
          ? parsed.participantId
          : DEFAULT_CONFIG.participantId,
      seed: DEFAULT_CONFIG.seed,
      enabledUiIds: filteredIds,
      trialsPerBlock: [3, 4, 5].includes(Number(parsed.trialsPerBlock))
        ? Number(parsed.trialsPerBlock)
        : DEFAULT_CONFIG.trialsPerBlock,
      practiceCount: [0, 1, 2].includes(Number(parsed.practiceCount))
        ? Number(parsed.practiceCount)
        : DEFAULT_CONFIG.practiceCount,
      includeMissTrials:
        typeof parsed.includeMissTrials === 'boolean'
          ? parsed.includeMissTrials
          : DEFAULT_CONFIG.includeMissTrials,
      triggerMode:
        parsed.triggerMode === 'static' || parsed.triggerMode === 'history-triggered'
          ? parsed.triggerMode
          : DEFAULT_CONFIG.triggerMode,
      chromeMode:
        parsed.chromeMode === 'controlled-neutral' || parsed.chromeMode === 'distinct-identities'
          ? parsed.chromeMode
          : DEFAULT_CONFIG.chromeMode,
      instructionMode:
        parsed.instructionMode === 'accuracy-priority' || parsed.instructionMode === 'standard-pace'
          ? parsed.instructionMode
          : DEFAULT_CONFIG.instructionMode,
      baselineOrderMode:
        parsed.baselineOrderMode === 'fixed-first' || parsed.baselineOrderMode === 'balanced-random'
          ? parsed.baselineOrderMode
          : DEFAULT_CONFIG.baselineOrderMode
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function loadSavedSession(): ExperimentSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExperimentSession;
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION || !Array.isArray(parsed.plannedTrials)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveSessionState(session: ExperimentSession | null) {
  try {
    if (!session) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // ストレージ制限環境ではメモリのみで続行
  }
}

export default function App() {
  const [stage, setStage] = useState<AppStage>('workbench');
  const [draftConfig, setDraftConfig] = useState<ExperimentConfig>(() => loadSavedDraftConfig());
  const [savedSession, setSavedSession] = useState<ExperimentSession | null>(() => {
    const loaded = loadSavedSession();
    return loaded && !loaded.finishedAtIso ? loaded : null;
  });

  // ギャラリーモード状態
  const [galleryUi, setGalleryUi] = useState<UiVariantId>('u00');
  const [galleryChrome, setGalleryChrome] = useState<ChromeMode>('distinct-identities');
  const [gallerySlot, setGallerySlot] = useState<number>(0);
  const [galleryHit, setGalleryHit] = useState<boolean>(true);
  const [galleryDomain, setGalleryDomain] = useState<DomainAreaId>('submissions');
  const [gallerySelectedItem, setGallerySelectedItem] = useState<WorkItem | null>(null);
  const [galleryFeedback, setGalleryFeedback] = useState<string>('');
  const [galleryNotice, setGalleryNotice] = useState<string>('');
  const [galleryPickerOpen, setGalleryPickerOpen] = useState<boolean>(false);

  // 本番実験状態
  const [session, setSession] = useState<ExperimentSession | null>(null);
  const [activeRecord, setActiveRecord] = useState<TrialRecord | null>(null);
  const [expDomain, setExpDomain] = useState<DomainAreaId>('announcements');
  const [expSelectedItem, setExpSelectedItem] = useState<WorkItem | null>(null);
  const [expFeedback, setExpFeedback] = useState<string>('');
  const [lastCompletionText, setLastCompletionText] = useState<string>('');

  const activeTrial = session?.plannedTrials[session.currentTrialIndex] ?? null;

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(draftConfig));
    } catch {
      // ignore storage errors
    }
  }, [draftConfig]);

  useEffect(() => {
    if (stage !== 'experiment' || !session || !activeTrial) return;
    const initialRecord = createTrialRecord(
      activeTrial,
      session.config.chromeMode,
      performance.now(),
      session.config.instructionMode ?? 'accuracy-priority'
    );
    setActiveRecord(initialRecord);
    setExpDomain('announcements');
    setExpSelectedItem(null);
    setExpFeedback('');
  }, [stage, session?.currentTrialIndex]);

  useEffect(() => {
    if (!session) return;
    if (session.finishedAtIso) {
      saveSessionState(null);
      setSavedSession(null);
    } else {
      saveSessionState(session);
      setSavedSession(session);
    }
  }, [session]);

  const galleryMission = useMemo(
    () => buildMissionForSlot('gallery-sample', gallerySlot),
    [gallerySlot]
  );
  const galleryItems = useMemo(
    () => buildItemsForDomain(galleryMission, galleryDomain, `gallery-${gallerySlot}`),
    [galleryMission, galleryDomain, gallerySlot]
  );
  const galleryAllItems = useMemo(
    () => buildAllItemsSnapshot(galleryMission, `gallery-${gallerySlot}`),
    [galleryMission, gallerySlot]
  );

  const expItems = useMemo(() => {
    if (!activeTrial) return [];
    return buildItemsForDomain(
      activeTrial.mission,
      expDomain,
      `exp-${session?.config.participantId}-${activeTrial.globalIndex}`
    );
  }, [activeTrial, expDomain, session?.config.participantId]);

  const expAllItems = useMemo(() => {
    if (!activeTrial) return [];
    return buildAllItemsSnapshot(
      activeTrial.mission,
      `exp-${session?.config.participantId}-${activeTrial.globalIndex}`
    );
  }, [activeTrial, session?.config.participantId]);

  const handleStartExperiment = (config: ExperimentConfig) => {
    const newSession = createExperimentSession(config);
    setSession(newSession);
    setLastCompletionText('');
    setStage('experiment');
  };

  const handleOpenGallery = (startUiId: UiVariantId, chromeMode: ChromeMode) => {
    setGalleryUi(startUiId);
    setGalleryChrome(chromeMode);
    setGallerySelectedItem(null);
    setGalleryFeedback('');
    setGalleryNotice('');
    setGalleryPickerOpen(false);
    setStage('gallery');
  };

  const handleResumeSession = () => {
    if (!savedSession) return;
    setSession(savedSession);
    if (savedSession.pendingEvaluationBlockIndex !== null) {
      setStage('evaluation');
    } else {
      setStage('experiment');
    }
  };

  const handleDiscardSaved = () => {
    saveSessionState(null);
    setSavedSession(null);
  };

  const currentGalleryIdx = UI_CATALOG.findIndex(u => u.id === galleryUi);
  const gallerySpec = UI_CATALOG_MAP[galleryUi] ?? UI_CATALOG[0];

  const switchGalleryUi = (nextId: UiVariantId) => {
    setGalleryUi(nextId);
    setGallerySelectedItem(null);
    setGalleryFeedback('');
    setGalleryNotice('');
    setGalleryPickerOpen(false);
  };

  const handleGallerySubmit = (item: WorkItem, chosenOption: string) => {
    if (item.isArchived) {
      setGalleryFeedback('2025年度の終了記録です．一覧へ戻って2026年度項目を選択してください．');
      return;
    }
    if (item.id !== galleryMission.targetItemId) {
      setGalleryFeedback(`別の項目が開かれています．目標：「${galleryMission.targetTitle}」`);
      return;
    }
    if (chosenOption !== galleryMission.targetOption) {
      setGalleryFeedback(`「${galleryMission.targetOption}」を選択してから保存してください．`);
      return;
    }
    setGalleryFeedback('');
    setGallerySelectedItem(null);
    setGalleryNotice(`完了確認：「${item.title}」を「${chosenOption}」に設定しました．`);
    setGallerySlot(prev => prev + 1);
  };

  const handleExpNav = (domain: DomainAreaId) => {
    if (!activeTrial || !activeRecord) return;
    setExpDomain(domain);
    setExpSelectedItem(null);
    setExpFeedback('');
    setActiveRecord(prev =>
      prev ? logNavClick(prev, activeTrial, domain, performance.now()) : prev
    );
  };

  const handleExpOpenItem = (item: WorkItem, opts?: { shortcut?: boolean }) => {
    if (!activeTrial || !activeRecord) return;
    setExpSelectedItem(item);
    setExpFeedback('');
    setActiveRecord(prev =>
      prev ? logItemSelect(prev, activeTrial, item, performance.now(), opts) : prev
    );
  };

  const handleExpRevert = () => {
    setActiveRecord(prev => (prev ? logRevertBaseline(prev, performance.now()) : prev));
    setExpSelectedItem(null);
    setExpFeedback('');
  };

  const handleExpSubmitOption = (item: WorkItem, chosenOption: string) => {
    if (!session || !activeTrial || !activeRecord) return;
    const outcome = evaluateOptionSubmit(
      activeRecord,
      activeTrial,
      item,
      chosenOption,
      performance.now()
    );

    if (!outcome.correct) {
      setActiveRecord(outcome.updatedRecord);
      if (outcome.reason === 'archived_item') {
        setExpFeedback('前年度（2025年度）の終了記録です．一覧から2026年度項目を選択してください．');
      } else if (outcome.reason === 'wrong_item') {
        setExpFeedback(`指定外の項目です．目標：「${activeTrial.mission.targetTitle}」を開いてください．`);
      } else {
        setExpFeedback(`設定が一致しません．「${activeTrial.mission.targetOption}」を選択してください．`);
      }
      return;
    }

    const completedRecords = [...session.trialRecords, outcome.updatedRecord];
    const nextIndex = session.currentTrialIndex + 1;
    const nextTrial = session.plannedTrials[nextIndex] ?? null;

    setLastCompletionText(activeTrial.mission.shortGoal);

    const isEndOfRealBlock =
      !activeTrial.isPractice && (!nextTrial || nextTrial.blockIndex !== activeTrial.blockIndex);

    if (isEndOfRealBlock) {
      setSession({
        ...session,
        trialRecords: completedRecords,
        currentTrialIndex: nextIndex,
        pendingEvaluationBlockIndex: activeTrial.blockIndex
      });
      setStage('evaluation');
      return;
    }

    setSession({
      ...session,
      trialRecords: completedRecords,
      currentTrialIndex: nextIndex
    });
  };

  const handleEvaluationSubmit = (evaluation: BlockEvaluation) => {
    if (!session) return;
    const updatedEvaluations = [...session.evaluations, evaluation];
    const allFinished = session.currentTrialIndex >= session.plannedTrials.length;

    const updatedSession: ExperimentSession = {
      ...session,
      evaluations: updatedEvaluations,
      pendingEvaluationBlockIndex: null,
      finishedAtIso: allFinished ? new Date().toISOString() : null
    };

    setSession(updatedSession);
    if (allFinished) {
      setStage('analytics');
    } else {
      setStage('experiment');
    }
  };

  if (stage === 'workbench') {
    return (
      <StudioWorkbench
        draftConfig={draftConfig}
        onUpdateConfig={setDraftConfig}
        savedSession={savedSession}
        onStartExperiment={handleStartExperiment}
        onOpenGallery={handleOpenGallery}
        onResumeSession={handleResumeSession}
        onDiscardSaved={handleDiscardSaved}
      />
    );
  }

  if (stage === 'gallery') {
    const safeIdx = currentGalleryIdx >= 0 ? currentGalleryIdx : 0;
    const prevUi = UI_CATALOG[(safeIdx - 1 + UI_CATALOG.length) % UI_CATALOG.length];
    const nextUi = UI_CATALOG[(safeIdx + 1) % UI_CATALOG.length];

    return (
      <div className="relative min-h-screen">
        <AdaptiveStageRouter
          key={`gallery-${galleryUi}-${galleryChrome}`}
          uiId={galleryUi}
          chromeMode={galleryChrome}
          activeDomain={galleryDomain}
          items={galleryItems}
          allItems={galleryAllItems}
          mission={galleryMission}
          isHit={galleryHit}
          selectedItem={gallerySelectedItem}
          errorFeedback={galleryFeedback}
          onSelectDomain={d => {
            setGalleryDomain(d);
            setGallerySelectedItem(null);
            setGalleryFeedback('');
          }}
          onOpenItem={item => {
            setGallerySelectedItem(item);
            setGalleryFeedback('');
          }}
          onBackToList={() => {
            setGallerySelectedItem(null);
            setGalleryFeedback('');
          }}
          onSubmitOption={handleGallerySubmit}
        />

        <div className="fixed left-5 bottom-5 z-50 w-[440px] max-w-[calc(100vw-2.5rem)]">
          {galleryPickerOpen && (
            <div className="animate-panel-reveal mb-2 max-h-[60vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl">
              <div className="mb-2 flex items-center justify-between border-b border-slate-200 pb-2 text-sm font-bold text-slate-900">
                <span>全{UI_CATALOG.length}種UIダイレクト切替</span>
                <span className="text-slate-500">クリックで即切替</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {UI_CATALOG.map(spec => {
                  const active = spec.id === galleryUi;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => switchGalleryUi(spec.id)}
                      className={`ui-control rounded-lg border px-2.5 py-2 text-left text-sm cursor-pointer ${
                        active
                          ? 'border-zinc-900 bg-zinc-900 text-white font-bold'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100'
                      }`}
                    >
                      <div>{spec.id.toUpperCase()}：{spec.shortLabel}</div>
                      <div className={active ? 'text-zinc-300' : 'text-zinc-500'}>
                        {spec.brandTitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <aside
            aria-label="ギャラリー操作バー"
            className="animate-panel-reveal rounded-xl border border-zinc-300 bg-white/95 p-3.5 shadow-xl space-y-2.5 text-zinc-900"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="前のUI"
                  onClick={() => switchGalleryUi(prevUi.id)}
                  className="ui-control rounded-md border border-zinc-300 p-1.5 hover:bg-zinc-100 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryPickerOpen(prev => !prev)}
                  className="ui-control inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-1.5 text-sm font-bold text-white hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>{gallerySpec.id.toUpperCase()}：{gallerySpec.shortLabel}</span>
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="次のUI"
                  onClick={() => switchGalleryUi(nextUi.id)}
                  className="ui-control rounded-md border border-zinc-300 p-1.5 hover:bg-zinc-100 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStage('workbench')}
                className="ui-control rounded-md border border-zinc-300 bg-zinc-50 px-3.5 py-1.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-200 whitespace-nowrap cursor-pointer"
              >
                選定画面へ戻る
              </button>
            </div>

            <div className="text-sm text-zinc-800">
              <strong className="text-zinc-950">試し課題：</strong>
              {galleryMission.shortGoal}（領域：
              {galleryMission.domain === 'submissions'
                ? '提出物'
                : galleryMission.domain === 'courses'
                  ? '受講科目'
                  : galleryMission.domain === 'evaluations'
                    ? '成績'
                    : galleryMission.domain === 'announcements'
                      ? '教務連絡'
                      : '通知'}
              ）
            </div>

            {galleryNotice && (
              <div className="animate-panel-reveal rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1 text-sm font-semibold text-zinc-900">
                {galleryNotice}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-2 text-sm">
              <button
                type="button"
                onClick={() => setGalleryHit(prev => !prev)}
                className={`ui-control rounded-md border px-3 py-1 font-semibold whitespace-nowrap cursor-pointer ${
                  galleryHit
                    ? 'border-zinc-900 bg-zinc-100 text-zinc-900'
                    : 'border-amber-600 bg-amber-50 text-amber-950'
                }`}
              >
                Z状態：{galleryHit ? '推薦的中 (Hit)' : '推薦外れ (Miss)'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setGalleryChrome(prev =>
                    prev === 'distinct-identities' ? 'controlled-neutral' : 'distinct-identities'
                  )
                }
                className="ui-control inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-3 py-1 font-semibold text-zinc-800 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{galleryChrome === 'distinct-identities' ? '他サイト模倣外観' : '同一LMS統一外観'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setGallerySlot(prev => prev + 1);
                  setGallerySelectedItem(null);
                  setGalleryNotice('');
                }}
                className="ui-control inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-3 py-1 font-semibold text-zinc-700 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>課題入替</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (stage === 'experiment' && session && activeTrial && activeRecord) {
    const displayedUiId = activeRecord.revertedToBaseline
      ? 'u00'
      : activeTrial.initialDisplayUiId;

    const totalInBlock = activeTrial.isPractice
      ? session.config.practiceCount
      : session.config.trialsPerBlock;
    const progressLabel = `${activeTrial.withinBlockIndex + 1} / ${totalInBlock}`;

    return (
      <div className="relative min-h-screen">
        <AdaptiveStageRouter
          key={`exp-${activeTrial.globalIndex}-${displayedUiId}`}
          uiId={displayedUiId}
          chromeMode={session.config.chromeMode}
          activeDomain={expDomain}
          items={expItems}
          allItems={expAllItems}
          mission={activeTrial.mission}
          isHit={activeTrial.isHit}
          selectedItem={expSelectedItem}
          errorFeedback={expFeedback}
          onSelectDomain={handleExpNav}
          onOpenItem={handleExpOpenItem}
          onBackToList={() => {
            setExpSelectedItem(null);
            setExpFeedback('');
          }}
          onSubmitOption={handleExpSubmitOption}
        />

        <CornerMissionWidget
          trial={activeTrial}
          record={activeRecord}
          instructionMode={session.config.instructionMode ?? 'accuracy-priority'}
          blockProgressLabel={progressLabel}
          lastCompletionText={lastCompletionText}
          onToggleCollapseCount={() =>
            setActiveRecord(prev => (prev ? logMissionToggle(prev) : prev))
          }
          onRevertToBaseline={handleExpRevert}
          onAbortExperiment={() => setStage('workbench')}
        />
      </div>
    );
  }

  if (stage === 'evaluation' && session && session.pendingEvaluationBlockIndex !== null) {
    const blockIdx = session.pendingEvaluationBlockIndex;
    const blockUiId = session.uiOrder[blockIdx];
    const revertedInBlock = session.trialRecords.some(
      r => !r.isPractice && r.blockIndex === blockIdx && r.revertedToBaseline
    );

    return (
      <EvaluationSheet
        blockIndex={blockIdx}
        totalBlocks={session.uiOrder.length}
        uiId={blockUiId}
        triggerMode={blockUiId === 'u00' ? 'static' : session.config.triggerMode}
        revertedInBlock={revertedInBlock}
        onSubmit={handleEvaluationSubmit}
      />
    );
  }

  if (stage === 'analytics' && session) {
    return (
      <AnalyticsView
        session={session}
        onReturnWorkbench={() => {
          setSession(null);
          setStage('workbench');
        }}
      />
    );
  }

  return null;
}
