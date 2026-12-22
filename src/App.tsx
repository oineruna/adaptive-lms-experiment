import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  RefreshCw,
  Ruler
} from 'lucide-react';
import { AnalyticsView } from './components/AnalyticsView';
import { ConsentGate } from './components/ConsentGate';
import { CornerMissionWidget } from './components/CornerMissionWidget';
import { DomDiffInspector } from './components/DomDiffInspector';
import { EvaluationSheet } from './components/EvaluationSheet';
import { FinalPreferenceSurvey } from './components/FinalPreferenceSurvey';
import { ParticipantCompleteView } from './components/ParticipantCompleteView';
import { StudioWorkbench } from './components/StudioWorkbench';
import { TrialReadyGate } from './components/TrialReadyGate';
import { AdaptiveStageRouter } from './components/uis/AdaptiveStageRouter';
import {
  buildCompactAlignmentGraph,
  captureDomSnapshot,
  computeDomDiff,
  computeRelativeRelation,
  type DomLayoutSnapshot
} from './core/domMetrics';
import {
  generateParticipantCode,
  parseRuntimeUrlContext,
  syncParticipantIdToUrl
} from './core/participantUrl';
import {
  uploadSessionResult,
  type UploadResult
} from './core/resultUploader';
import {
  SCHEMA_VERSION,
  buildEvaluationRecord,
  createExperimentSession,
  createTrialRecord,
  evaluateOptionSubmit,
  logBackToList,
  logItemSelect,
  logNavClick,
  logRevertBaseline,
  mergeTelemetrySnapshot
} from './core/sessionEngine';
import {
  buildAllItemsSnapshot,
  buildItemsForDomain,
  buildMissionForSlot
} from './data/domainTasks';
import {
  ACTIVE_EXPERIMENT_UI_IDS,
  DOMAIN_AREAS,
  UI_CATALOG
} from './data/uiCatalog';

// ギャラリー（デバッグ閲覧）は不採用UIも含めた全UIを表示
const GALLERY_CATALOG = UI_CATALOG;
import type {
  BlockDomSummary,
  BlockEvaluation,
  ChromeMode,
  DomainAreaId,
  ExperimentConfig,
  ExperimentSession,
  FinalPreferenceSurveyResponse,
  TrialRecord,
  TrialTelemetrySnapshot,
  UiVariantId,
  WorkItem
} from './types/experiment';

type AppStage =
  | 'workbench'
  | 'consent'
  | 'gallery'
  | 'experiment'
  | 'evaluation'
  | 'final-survey'
  | 'complete'
  | 'analytics';

const STORAGE_KEY = 'adaptive-ui-studio-session-v16';
const CONFIG_STORAGE_KEY = 'adaptive-ui-studio-draft-config-v13';
const COMPLETED_LOCK_KEY = 'adaptive-ui-completed-lock-v1';
const AUTO_PID_SESSION_KEY = 'adaptive-ui-auto-pid-v1';
const IN_PROGRESS_SESSION_KEY = 'adaptive-ui-in-progress-v1';

// 本番実験で採用する確定 9 UI（Williams 18パターン対応）
export const MAIN_12_SET: UiVariantId[] = ACTIVE_EXPERIMENT_UI_IDS;

const DEFAULT_CONFIG: ExperimentConfig = {
  participantId: generateParticipantCode(),
  seed: 'study3-dissertation-2026',
  enabledUiIds: MAIN_12_SET,
  trialsPerBlock: 3,
  practiceCount: 3,
  includeMissTrials: false,
  triggerMode: 'static',
  chromeMode: 'distinct-identities',
  instructionMode: 'accuracy-priority',
  baselineOrderMode: 'balanced-random'
};

function scheduleAfterLayoutPaint(callback: () => void): () => void {
  let raf1 = 0;
  let raf2 = 0;
  raf1 = window.requestAnimationFrame(() => {
    raf2 = window.requestAnimationFrame(callback);
  });
  return () => {
    window.cancelAnimationFrame(raf1);
    window.cancelAnimationFrame(raf2);
  };
}

function normalizeSnapshotBySlot(snap: DomLayoutSnapshot): DomLayoutSnapshot {
  const idToSlot = new Map<string, string>();
  const orderedIds =
    snap.expectedItemIds.length > 0 ? snap.expectedItemIds : Object.keys(snap.workItems);
  orderedIds.forEach((id, idx) => idToSlot.set(id, `slot-${idx}`));
  Object.keys(snap.workItems).forEach(id => {
    if (!idToSlot.has(id)) {
      idToSlot.set(id, `slot-${idToSlot.size}`);
    }
  });

  const normalizedWorkItems: Record<string, DomLayoutSnapshot['workItems'][string]> = {};
  for (const [origId, box] of Object.entries(snap.workItems)) {
    const slotKey = idToSlot.get(origId) ?? origId;
    normalizedWorkItems[slotKey] = { ...box, key: slotKey };
  }

  const normalizedParentAligns: DomLayoutSnapshot['itemParentAligns'] = {};
  for (const [origId, attrs] of Object.entries(snap.itemParentAligns ?? {})) {
    const slotKey = idToSlot.get(origId) ?? origId;
    normalizedParentAligns[slotKey] = attrs;
  }

  const normalizedEdges = snap.itemAlignmentEdges.map(edge => ({
    ...edge,
    from: idToSlot.get(edge.from) ?? edge.from,
    to: idToSlot.get(edge.to) ?? edge.to
  }));

  return {
    ...snap,
    expectedItemIds: orderedIds.map((_, idx) => `slot-${idx}`),
    workItems: normalizedWorkItems,
    itemParentAligns: normalizedParentAligns,
    itemAlignmentEdges: normalizedEdges
  };
}

function buildBlockDomSummary(
  uiId: UiVariantId,
  blockIndex: number,
  snap: DomLayoutSnapshot,
  baselineSnap: DomLayoutSnapshot | null,
  prevSnap: DomLayoutSnapshot | null
): BlockDomSummary {
  const normalizedSelf = normalizeSnapshotBySlot(snap);
  const ownHiddenRatio =
    snap.expectedItemIds.length > 0
      ? Number(
          (
            Math.max(0, snap.expectedItemIds.length - snap.visibleItemCount) /
            snap.expectedItemIds.length
          ).toFixed(3)
        )
      : 0;

  const baseDiff = baselineSnap
    ? computeDomDiff(normalizeSnapshotBySlot(baselineSnap), normalizedSelf)
    : null;
  const prevDiff = prevSnap
    ? computeDomDiff(normalizeSnapshotBySlot(prevSnap), normalizedSelf)
    : null;

  const prevOwnHiddenRatio =
    prevSnap && prevSnap.expectedItemIds.length > 0
      ? Math.max(0, prevSnap.expectedItemIds.length - prevSnap.visibleItemCount) /
        prevSnap.expectedItemIds.length
      : null;

  return {
    uiId,
    blockIndex,
    capturedAtIso: snap.capturedAtIso,
    // C. Self DOM & Visual Surface Features
    viewportWidth: snap.viewportWidth,
    viewportHeight: snap.viewportHeight,
    navToListRelation: snap.navToListRelation,
    navToListAlignedEdges: snap.navToListAlignedEdges,
    navParentAlign: snap.navParentAlign,
    listParentAlign: snap.listParentAlign,
    navAreaRatio: snap.navAreaRatio,
    listAreaRatio: snap.listAreaRatio,
    listColumnCount: snap.listColumnCount,
    visibleItemCount: snap.visibleItemCount,
    inViewportItemCount: snap.inViewportItemCount,
    interactiveElementCount: snap.interactiveElementCount,
    meanItemWidthPx: snap.meanItemWidthPx,
    meanItemHeightPx: snap.meanItemHeightPx,
    meanItemAreaNorm: snap.meanItemAreaNorm,
    meanFontSizePx: snap.meanFontSizePx,
    meanBorderWidthPx: snap.meanBorderWidthPx,
    meanBorderRadiusPx: snap.meanBorderRadiusPx,
    shadowedItemRatio: snap.shadowedItemRatio,
    meanItemContrastRatio: snap.meanItemContrastRatio,
    minItemOpacity: snap.minItemOpacity,
    maxBackdropBlurPx: snap.maxBackdropBlurPx,
    hasBannerInsert: snap.hasBannerInsert,
    // A. Diff vs Baseline U00
    navShiftDistPx: baseDiff ? baseDiff.navShiftDistPx : uiId === 'u00' ? 0 : null,
    navShiftNorm: baseDiff ? baseDiff.navShiftNorm : uiId === 'u00' ? 0 : null,
    navItemMeanShiftPx: baseDiff ? baseDiff.navItemMeanShiftPx : uiId === 'u00' ? 0 : null,
    meanItemShiftPx: baseDiff ? baseDiff.meanItemShiftPx : uiId === 'u00' ? 0 : null,
    meanItemShiftNorm: baseDiff ? baseDiff.meanItemShiftNorm : uiId === 'u00' ? 0 : null,
    meanItemShiftDyPx: baseDiff ? baseDiff.meanItemShiftDyPx : uiId === 'u00' ? 0 : null,
    maxItemShiftPx: baseDiff ? baseDiff.maxItemShiftPx : uiId === 'u00' ? 0 : null,
    meanItemAreaRatio: baseDiff ? baseDiff.meanItemAreaRatio : uiId === 'u00' ? 1 : null,
    navRelationChanged: baseDiff ? baseDiff.navRelationChanged : uiId === 'u00' ? false : null,
    alignmentChangeRatio: baseDiff ? baseDiff.alignmentChangeRatio : uiId === 'u00' ? 0 : null,
    alignmentEdgeChangeRatio: baseDiff
      ? baseDiff.alignmentEdgeChangeRatio
      : uiId === 'u00'
        ? 0
        : null,
    parentChildAlignChangeRatio: baseDiff
      ? baseDiff.parentChildAlignChangeRatio
      : uiId === 'u00'
        ? 0
        : null,
    hiddenItemRatio: ownHiddenRatio,
    outOfViewportAddedCount: baseDiff ? baseDiff.outOfViewportAddedCount : uiId === 'u00' ? 0 : null,
    // B. Sequential Transition Diff vs Previous Block UI
    prevUiId: prevSnap ? prevSnap.uiId : null,
    prevNavShiftDistPx: prevDiff ? prevDiff.navShiftDistPx : null,
    prevNavShiftNorm: prevDiff ? prevDiff.navShiftNorm : null,
    prevMeanItemShiftPx: prevDiff ? prevDiff.meanItemShiftPx : null,
    prevMeanItemShiftNorm: prevDiff ? prevDiff.meanItemShiftNorm : null,
    prevAlignmentChangeRatio: prevDiff ? prevDiff.alignmentChangeRatio : null,
    prevAlignmentEdgeChangeRatio: prevDiff ? prevDiff.alignmentEdgeChangeRatio : null,
    prevParentChildAlignChangeRatio: prevDiff ? prevDiff.parentChildAlignChangeRatio : null,
    prevNavRelationChanged: prevDiff ? prevDiff.navRelationChanged : null,
    prevHiddenDelta:
      prevOwnHiddenRatio !== null ? Number((ownHiddenRatio - prevOwnHiddenRatio).toFixed(3)) : null,
    // Compact Alignment Graph (slot-normalized for reproducible graph analysis)
    alignmentGraph: buildCompactAlignmentGraph(normalizedSelf)
  };
}

interface MutableTelemetry extends TrialTelemetrySnapshot {
  trialStartAtMs: number;
  lastPointerX: number | null;
  lastPointerY: number | null;
  lastSampleAtMs: number;
  lastVecX: number;
  lastVecY: number;
  lastScrollY: number;
  lastScrollX: number;
  lastActivityAtMs: number;
  lastClickAtMs: number | null;
  clickIntervalSumMs: number;
  clickIntervalCount: number;
  hoveredItemKeys: Set<string>;
  lastHoveredKey: string | null;
  pointerTypeSet: Set<string>;
  optimalWaypoints: {
    start?: [number, number];
    nav?: [number, number];
    item?: [number, number];
    option?: [number, number];
    submit?: [number, number];
  };
}

function createEmptyTelemetry(
  nowMs: number,
  startClickPos: [number, number] | null = null
): MutableTelemetry {
  return {
    trialStartAtMs: nowMs,
    totalMouseClicks: 0,
    mouseDistancePx: 0,
    mouseDirectionChanges: 0,
    scrollEventCount: 0,
    scrollDistancePx: 0,
    keyPressCount: 0,
    hesitationPauseCount: 0,
    maxPauseMs: 0,
    optionChangeClicks: 0,
    firstActionAtMs: null,
    firstPointerMoveLatencyMs: null,
    windowBlurCount: 0,
    clickIntervalMeanMs: null,
    itemHoverCount: 0,
    uniqueItemsHovered: 0,
    pointerTypesUsed: [],
    startClickPos,
    optimalMouseDistancePx: null,
    mousePathEfficiencyRatio: null,
    maxDeviationPx: null,
    meanSegmentDeviationPx: null,
    pointerTrajectory: startClickPos ? [[0, startClickPos[0], startClickPos[1]]] : [],
    clickEvents: [],
    actionTrace: [],
    lastPointerX: startClickPos ? startClickPos[0] : null,
    lastPointerY: startClickPos ? startClickPos[1] : null,
    lastSampleAtMs: nowMs,
    lastVecX: 0,
    lastVecY: 0,
    lastScrollY: typeof window !== 'undefined' ? window.scrollY : 0,
    lastScrollX: typeof window !== 'undefined' ? window.scrollX : 0,
    lastActivityAtMs: nowMs,
    lastClickAtMs: null,
    clickIntervalSumMs: 0,
    clickIntervalCount: 0,
    hoveredItemKeys: new Set<string>(),
    lastHoveredKey: null,
    pointerTypeSet: new Set<string>(),
    optimalWaypoints: startClickPos ? { start: startClickPos } : {}
  };
}

function computeTelemetryDerivedMetrics(t: MutableTelemetry) {
  const pts: [number, number][] = [];
  if (t.optimalWaypoints.start) pts.push(t.optimalWaypoints.start);
  if (t.optimalWaypoints.nav) pts.push(t.optimalWaypoints.nav);
  if (t.optimalWaypoints.item) pts.push(t.optimalWaypoints.item);
  if (t.optimalWaypoints.option) pts.push(t.optimalWaypoints.option);
  if (t.optimalWaypoints.submit) pts.push(t.optimalWaypoints.submit);

  let optimalDist = 0;
  for (let i = 1; i < pts.length; i++) {
    optimalDist += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  t.optimalMouseDistancePx = optimalDist > 0 ? Math.round(optimalDist) : null;

  // M4: クリック間セグメントごとの最大逸脱距離（MD: Maximum Deviation）を厳密算出
  // 1試行内の各移動区間（Start→Nav, Nav→Item, Item→Option, Option→Save 等）ごとに
  // その区間の始点→終点直線からの最大垂線距離を計算し，最大値と区間平均を記録する
  const traj = t.pointerTrajectory ?? [];
  const clicks = t.clickEvents ?? [];
  const segmentMaxDevs: number[] = [];

  const calcSegmentMaxDev = (segPts: [number, number][]): number => {
    if (segPts.length < 3) return 0;
    const pStart = segPts[0];
    const pEnd = segPts[segPts.length - 1];
    const segDx = pEnd[0] - pStart[0];
    const segDy = pEnd[1] - pStart[1];
    const segLen = Math.hypot(segDx, segDy);
    if (segLen <= 1) return 0;
    let localMax = 0;
    for (let i = 1; i < segPts.length - 1; i++) {
      const [px, py] = segPts[i];
      const dev =
        Math.abs(segDy * px - segDx * py + pEnd[0] * pStart[1] - pEnd[1] * pStart[0]) / segLen;
      if (dev > localMax) localMax = dev;
    }
    return localMax;
  };

  if (traj.length >= 2) {
    if (clicks.length > 0) {
      let prevT = -1;
      let prevEnd: [number, number] = [traj[0][1], traj[0][2]];
      for (const ck of clicks) {
        const segPts: [number, number][] = [prevEnd];
        for (const pt of traj) {
          if (pt[0] > prevT && pt[0] <= ck.tMs) {
            segPts.push([pt[1], pt[2]]);
          }
        }
        segPts.push([ck.x, ck.y]);
        segmentMaxDevs.push(calcSegmentMaxDev(segPts));
        prevT = ck.tMs;
        prevEnd = [ck.x, ck.y];
      }
    } else {
      segmentMaxDevs.push(calcSegmentMaxDev(traj.map(pt => [pt[1], pt[2]])));
    }
  }

  const maxDev = segmentMaxDevs.length > 0 ? Math.max(...segmentMaxDevs) : 0;
  const meanSegDev =
    segmentMaxDevs.length > 0
      ? segmentMaxDevs.reduce((s, v) => s + v, 0) / segmentMaxDevs.length
      : 0;

  t.maxDeviationPx = maxDev > 0 ? Math.round(maxDev) : 0;
  t.meanSegmentDeviationPx = meanSegDev > 0 ? Math.round(meanSegDev) : 0;
  t.uniqueItemsHovered = t.hoveredItemKeys.size;
  t.pointerTypesUsed = Array.from(t.pointerTypeSet);
}

function captureEnvironmentMeta() {
  if (typeof window === 'undefined') return undefined;
  return {
    userAgent: navigator.userAgent,
    platform: navigator.platform || '',
    devicePixelRatio: Number((window.devicePixelRatio || 1).toFixed(2)),
    screenWidth: window.screen?.width ?? 0,
    screenHeight: window.screen?.height ?? 0,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    maxTouchPoints: navigator.maxTouchPoints ?? 0,
    pointerTypesUsed: [] as string[]
  };
}

function loadSavedDraftConfig(): ExperimentConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<ExperimentConfig>;
    const validSet = new Set<string>(ACTIVE_EXPERIMENT_UI_IDS);
    const filteredIds = Array.isArray(parsed.enabledUiIds)
      ? parsed.enabledUiIds.filter((id): id is UiVariantId => validSet.has(id))
      : DEFAULT_CONFIG.enabledUiIds;

    return {
      participantId:
        typeof parsed.participantId === 'string' && parsed.participantId.trim()
          ? parsed.participantId
          : DEFAULT_CONFIG.participantId,
      seed: DEFAULT_CONFIG.seed,
      enabledUiIds: filteredIds.length > 0 ? filteredIds : DEFAULT_CONFIG.enabledUiIds,
      trialsPerBlock: [2, 3, 4].includes(Number(parsed.trialsPerBlock))
        ? Number(parsed.trialsPerBlock)
        : DEFAULT_CONFIG.trialsPerBlock,
      practiceCount: [0, 1, 2, 3].includes(Number(parsed.practiceCount))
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
      chromeMode: 'distinct-identities',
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

function loadCompletedLock(explicitUrlPid: string | null): ExperimentSession | null {
  try {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('reset') === '1') {
        localStorage.removeItem(COMPLETED_LOCK_KEY);
        return null;
      }
    }
    const raw = localStorage.getItem(COMPLETED_LOCK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExperimentSession;
    if (!parsed || !parsed.finishedAtIso) return null;
    // 明示的な ?pid=... が前回完了IDと一致する場合のみロック（最初のページを開き直した場合は新規IDで再実施可能）
    if (explicitUrlPid && parsed.config?.participantId === explicitUrlPid) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function resolveInitialFirstPagePid(urlPid: string | null): string {
  try {
    const prevAuto = typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem(AUTO_PID_SESSION_KEY)
      : null;
    // URLに明示指定が無い，または最初のページで自動発行したIDのまま再読み込みした場合は毎回新規IDを発行
    if (!urlPid || (prevAuto && urlPid === prevAuto)) {
      const fresh = generateParticipantCode();
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(AUTO_PID_SESSION_KEY, fresh);
      }
      return fresh;
    }
    return urlPid;
  } catch {
    return urlPid || generateParticipantCode();
  }
}

function saveCompletedLock(session: ExperimentSession) {
  try {
    localStorage.setItem(COMPLETED_LOCK_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

export default function App() {
  const runtimeCtx = useMemo(() => parseRuntimeUrlContext(), []);
  const initialDirectPid = useMemo(() => {
    if (!runtimeCtx.isParticipantDirectMode) return null;
    return resolveInitialFirstPagePid(runtimeCtx.urlPid);
  }, [runtimeCtx]);
  const existingCompletedLock = useMemo(
    () => (runtimeCtx.isParticipantDirectMode ? loadCompletedLock(initialDirectPid) : null),
    [runtimeCtx.isParticipantDirectMode, initialDirectPid]
  );

  // M3: 途中再開はデータ不整合を招くため禁止し，再読み込み時は途中データを自動破棄して最初からやり直す
  const [wasResetOnReload] = useState<boolean>(() => {
    let hadInProgress = false;
    try {
      if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(IN_PROGRESS_SESSION_KEY) === '1') {
        hadInProgress = true;
        sessionStorage.removeItem(IN_PROGRESS_SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
    const loaded = loadSavedSession();
    if (loaded && !loaded.finishedAtIso) {
      hadInProgress = true;
      saveSessionState(null);
    }
    return hadInProgress && !existingCompletedLock;
  });

  const [stage, setStage] = useState<AppStage>(() => {
    if (existingCompletedLock) return 'complete';
    return runtimeCtx.isParticipantDirectMode ? 'consent' : 'workbench';
  });
  const [draftConfig, setDraftConfig] = useState<ExperimentConfig>(() => {
    const loaded = loadSavedDraftConfig();
    if (initialDirectPid) {
      return { ...DEFAULT_CONFIG, participantId: initialDirectPid };
    }
    return loaded;
  });
  const [savedSession, setSavedSession] = useState<ExperimentSession | null>(null);

  useEffect(() => {
    if (initialDirectPid) {
      syncParticipantIdToUrl(initialDirectPid);
    }
  }, [initialDirectPid]);

  const isResearcherView =
    runtimeCtx.adminMode || runtimeCtx.devMode || !runtimeCtx.isParticipantDirectMode;

  // ギャラリーモード状態
  const [galleryUi, setGalleryUi] = useState<UiVariantId>('u00');
  const galleryChrome: ChromeMode = 'distinct-identities';
  const [gallerySlot, setGallerySlot] = useState<number>(0);
  const [galleryHit, setGalleryHit] = useState<boolean>(true);
  const [galleryDomain, setGalleryDomain] = useState<DomainAreaId>('submissions');
  const [gallerySelectedItem, setGallerySelectedItem] = useState<WorkItem | null>(null);
  const [galleryFeedback, setGalleryFeedback] = useState<string>('');
  const [galleryNotice, setGalleryNotice] = useState<string>('');
  const [galleryPickerOpen, setGalleryPickerOpen] = useState<boolean>(false);
  const [galleryDomOpen, setGalleryDomOpen] = useState<boolean>(false);
  const [galleryDomBaseline, setGalleryDomBaseline] = useState<DomLayoutSnapshot | null>(null);
  const [galleryDomCurrent, setGalleryDomCurrent] = useState<DomLayoutSnapshot | null>(null);
  const galleryStageRef = useRef<HTMLDivElement | null>(null);

  // 本番実験状態
  const [pendingConfig, setPendingConfig] = useState<ExperimentConfig | null>(() =>
    initialDirectPid ? { ...DEFAULT_CONFIG, participantId: initialDirectPid } : null
  );
  const [session, setSession] = useState<ExperimentSession | null>(() => existingCompletedLock);
  const [alreadySubmittedLock] = useState<boolean>(() =>
    Boolean(existingCompletedLock)
  );
  const [activeRecord, setActiveRecord] = useState<TrialRecord | null>(null);
  const [expDomain, setExpDomain] = useState<DomainAreaId>('announcements');
  const [expSelectedItem, setExpSelectedItem] = useState<WorkItem | null>(null);
  const [expFeedback, setExpFeedback] = useState<string>('');
  const [lastTrialOutcomeLabel, setLastTrialOutcomeLabel] = useState<string | null>(null);
  const [correctPopupMessage, setCorrectPopupMessage] = useState<string | null>(null);
  const correctPopupTimerRef = useRef<number | null>(null);
  const [trialReady, setTrialReady] = useState<boolean>(false);
  const readyGateShownAtRef = useRef<number>(performance.now());
  const startedTrialIdxRef = useRef<number | null>(null);
  const submittedTrialIdxRef = useRef<number | null>(null);
  const submittedEvalBlockRef = useRef<number | null>(null);
  const lastDebugSkipAtRef = useRef<number>(0);
  const [uploadResult, setUploadResult] = useState<UploadResult>(() =>
    existingCompletedLock
      ? {
          state: 'uploaded',
          target: 'vercel-blob',
          message: 'このブラウザからの回答はすでにサーバへ送信済みです．'
        }
      : {
          state: 'idle',
          target: 'local',
          message: ''
        }
  );
  const telemetryRef = useRef<MutableTelemetry>(createEmptyTelemetry(0));
  const expStageRef = useRef<HTMLDivElement | null>(null);
  const expDomSnapshotsRef = useRef<
    Record<string, { blockIndex: number; snap: DomLayoutSnapshot }>
  >({});
  const expPracticeBaselineRef = useRef<DomLayoutSnapshot | null>(null);
  const expNavFallbackRef = useRef<
    Record<
      string,
      {
        navContainer: DomLayoutSnapshot['navContainer'];
        navItems: DomLayoutSnapshot['navItems'];
        navParentAlign: DomLayoutSnapshot['navParentAlign'];
        navAreaRatio: number;
      }
    >
  >({});

  // M3: 実験実施中（課題・評価・最終アンケート）の誤リロード・タブ閉じに確認警告を表示
  useEffect(() => {
    const inActiveExperiment =
      stage === 'experiment' || stage === 'evaluation' || stage === 'final-survey';
    if (!inActiveExperiment) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [stage]);

  const activeTrial = session?.plannedTrials[session.currentTrialIndex] ?? null;

  const clearCorrectPopupTimer = () => {
    if (correctPopupTimerRef.current !== null) {
      window.clearTimeout(correctPopupTimerRef.current);
      correctPopupTimerRef.current = null;
    }
    setCorrectPopupMessage(null);
  };

  useEffect(() => {
    return () => {
      if (correctPopupTimerRef.current !== null) {
        window.clearTimeout(correctPopupTimerRef.current);
        correctPopupTimerRef.current = null;
      }
    };
  }, []);

  // HMR 等で旧スキーマのセッションがメモリに残っていた場合は自動で選定画面へリセット
  useEffect(() => {
    if (session && session.schemaVersion !== SCHEMA_VERSION) {
      clearCorrectPopupTimer();
      setSession(null);
      setActiveRecord(null);
      setTrialReady(false);
      setStage('workbench');
    }
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(draftConfig));
    } catch {
      // ignore storage errors
    }
  }, [draftConfig]);

  // 試行が切り替わるたびに中央カーソルリセット画面（TrialReadyGate）へ戻し，開始クリックまで計測を待機する
  useEffect(() => {
    if (stage !== 'experiment' || !session || !activeTrial) return;
    setTrialReady(false);
    readyGateShownAtRef.current = performance.now();
    setActiveRecord(null);
    const targetDomainIdx = DOMAIN_AREAS.findIndex(a => a.id === activeTrial.mission.domain);
    const fallbackNonTarget =
      DOMAIN_AREAS[(Math.max(0, targetDomainIdx) + 1) % DOMAIN_AREAS.length]?.id ?? 'announcements';
    const nonTargetStart =
      activeTrial.initialDomain && activeTrial.initialDomain !== activeTrial.mission.domain
        ? activeTrial.initialDomain
        : fallbackNonTarget;
    setExpDomain(nonTargetStart);
    setExpSelectedItem(null);
    setExpFeedback('');
  }, [stage, session?.currentTrialIndex]);

  const handleBeginActiveTrial = (startPos?: [number, number]) => {
    if (!session || !activeTrial || trialReady) return;
    if (startedTrialIdxRef.current === activeTrial.globalIndex) return;
    startedTrialIdxRef.current = activeTrial.globalIndex;
    const now = performance.now();
    const readyWaitMs = Math.max(0, Math.round(now - readyGateShownAtRef.current));
    const initialRecord = createTrialRecord(
      activeTrial,
      session.config.chromeMode,
      now,
      session.config.instructionMode ?? 'accuracy-priority',
      readyWaitMs
    );
    const fallbackStart: [number, number] =
      startPos ??
      (typeof window !== 'undefined'
        ? [Math.round(window.innerWidth / 2), Math.round(window.innerHeight / 2)]
        : [640, 360]);
    telemetryRef.current = createEmptyTelemetry(now, fallbackStart);

    // ターゲット領域タブの中心座標を最適経路ウェイポイントとして計測
    window.requestAnimationFrame(() => {
      const stageEl = expStageRef.current;
      if (!stageEl) return;
      const navEl = stageEl.querySelector<HTMLElement>(
        `[data-ui-role="nav-item"][data-ui-key="${activeTrial.mission.domain}"]`
      );
      if (navEl) {
        const r = navEl.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          telemetryRef.current.optimalWaypoints.nav = [
            Math.round(r.left + r.width / 2),
            Math.round(r.top + r.height / 2)
          ];
        }
      }
    });

    setActiveRecord(initialRecord);
    setTrialReady(true);
  };

  // ターゲット領域描画時・詳細画面描画時に最適経路ウェイポイント（項目・選択肢・保存ボタン中心）を自動計測
  useEffect(() => {
    if (stage !== 'experiment' || !trialReady || !activeTrial) return;
    const timer = window.setTimeout(() => {
      const stageEl = expStageRef.current;
      if (!stageEl) return;
      const t = telemetryRef.current;
      if (expDomain === activeTrial.mission.domain && !t.optimalWaypoints.item) {
        const itemEl = stageEl.querySelector<HTMLElement>(
          `[data-ui-role="work-item"][data-ui-key="${activeTrial.mission.targetItemId}"]`
        );
        if (itemEl) {
          const r = itemEl.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            t.optimalWaypoints.item = [
              Math.round(r.left + r.width / 2),
              Math.round(r.top + r.height / 2)
            ];
          }
        }
      }
      if (expSelectedItem && expSelectedItem.id === activeTrial.mission.targetItemId) {
        if (!t.optimalWaypoints.option) {
          const radios = Array.from(
            stageEl.querySelectorAll<HTMLElement>('[role="radio"], [role="radiogroup"] button')
          );
          const targetRadio =
            radios.find(el => el.innerText?.trim() === activeTrial.mission.targetOption) ??
            radios.find(el => el.innerText?.includes(activeTrial.mission.targetOption));
          if (targetRadio) {
            const r = targetRadio.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              t.optimalWaypoints.option = [
                Math.round(r.left + r.width / 2),
                Math.round(r.top + r.height / 2)
              ];
            }
          }
        }
        if (!t.optimalWaypoints.submit) {
          const buttons = Array.from(stageEl.querySelectorAll<HTMLElement>('button'));
          const saveBtn = buttons.find(b => {
            const r = b.getBoundingClientRect();
            const txt = b.innerText ?? '';
            return r.width > 0 && r.height > 0 && (txt.includes('保存') || txt.includes('確定'));
          });
          if (saveBtn) {
            const r = saveBtn.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              t.optimalWaypoints.submit = [
                Math.round(r.left + r.width / 2),
                Math.round(r.top + r.height / 2)
              ];
            }
          }
        }
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [stage, trialReady, activeTrial, expDomain, expSelectedItem]);

  // 操作中の全客観行動ログ（20Hz生マウス軌跡・全クリック座標・ホバー数・方向転換・迷い停止）を収集
  useEffect(() => {
    if (stage !== 'experiment' || !trialReady || !activeTrial) return;

    const recordActivity = (now: number) => {
      const t = telemetryRef.current;
      const pauseMs = now - t.lastActivityAtMs;
      if (pauseMs > t.maxPauseMs) {
        t.maxPauseMs = pauseMs;
      }
      if (pauseMs >= 1500) {
        t.hesitationPauseCount += 1;
      }
      t.lastActivityAtMs = now;
    };

    const pushTrace = (
      type: NonNullable<TrialTelemetrySnapshot['actionTrace']>[number]['type'],
      now: number,
      detail?: string,
      coords?: [number, number]
    ) => {
      const trace = telemetryRef.current.actionTrace;
      if (trace && trace.length < 200) {
        trace.push({
          tMs: Math.max(0, Math.round(now - telemetryRef.current.trialStartAtMs)),
          type,
          detail,
          ...(coords ? { x: coords[0], y: coords[1] } : {})
        });
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const stageEl = expStageRef.current;
      if (stageEl && !stageEl.contains(e.target as Node)) return;
      const now = performance.now();
      const t = telemetryRef.current;
      const rx = Math.round(e.clientX);
      const ry = Math.round(e.clientY);
      const tMs = Math.max(0, Math.round(now - t.trialStartAtMs));
      recordActivity(now);
      if (e.pointerType) t.pointerTypeSet.add(e.pointerType);
      if (t.firstActionAtMs === null) {
        t.firstActionAtMs = now;
      }
      if (t.lastClickAtMs !== null) {
        t.clickIntervalSumMs += now - t.lastClickAtMs;
        t.clickIntervalCount += 1;
        t.clickIntervalMeanMs = Math.round(t.clickIntervalSumMs / t.clickIntervalCount);
      }
      t.lastClickAtMs = now;
      t.totalMouseClicks += 1;

      const el = e.target as HTMLElement | null;
      const roleEl = el?.closest<HTMLElement>('[data-ui-role]');
      const btnEl = el?.closest<HTMLElement>('button, [role="radio"]');
      const rectEl = btnEl ?? roleEl ?? el;
      const rect = rectEl?.getBoundingClientRect();
      const label = (btnEl?.innerText || el?.innerText || '').trim().slice(0, 32);

      if (t.clickEvents && t.clickEvents.length < 150) {
        t.clickEvents.push({
          tMs,
          x: rx,
          y: ry,
          pointerType: e.pointerType || 'mouse',
          targetRole: roleEl?.dataset.uiRole,
          targetKey: roleEl?.dataset.uiKey,
          targetLabel: label || undefined,
          targetRect:
            rect && rect.width > 0
              ? [Math.round(rect.left), Math.round(rect.top), Math.round(rect.width), Math.round(rect.height)]
              : undefined
        });
      }

      const isOptionControl = Boolean(
        el?.closest('[role="radiogroup"] button, [role="radio"], input[type="radio"], select')
      );
      if (isOptionControl) {
        t.optionChangeClicks += 1;
        pushTrace('option', now, label.slice(0, 24), [rx, ry]);
      } else {
        pushTrace('click', now, label.slice(0, 24), [rx, ry]);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const t = telemetryRef.current;
      if (e.pointerType) t.pointerTypeSet.add(e.pointerType);

      if (t.lastPointerX !== null && t.lastPointerY !== null) {
        const dx = e.clientX - t.lastPointerX;
        const dy = e.clientY - t.lastPointerY;
        const dist = Math.hypot(dx, dy);
        if (dist >= 2) {
          if (t.firstPointerMoveLatencyMs === null) {
            t.firstPointerMoveLatencyMs = Math.max(0, Math.round(now - t.trialStartAtMs));
          }
          t.mouseDistancePx += dist;
          recordActivity(now);
          if (dist >= 6) {
            if (t.lastVecX !== 0 || t.lastVecY !== 0) {
              const dot = dx * t.lastVecX + dy * t.lastVecY;
              if (dot < 0) {
                t.mouseDirectionChanges += 1;
              }
            }
            t.lastVecX = dx;
            t.lastVecY = dy;
          }
        }
      }
      t.lastPointerX = e.clientX;
      t.lastPointerY = e.clientY;

      // 20 Hz（50ms 間隔・最大 600 点）で生マウス軌跡を記録
      if (
        t.pointerTrajectory &&
        t.pointerTrajectory.length < 600 &&
        now - t.lastSampleAtMs >= 50
      ) {
        t.lastSampleAtMs = now;
        t.pointerTrajectory.push([
          Math.max(0, Math.round(now - t.trialStartAtMs)),
          Math.round(e.clientX),
          Math.round(e.clientY)
        ]);
      }

      // 項目ホバー回数の計測
      const targetEl = e.target as HTMLElement | null;
      const itemEl = targetEl?.closest<HTMLElement>('[data-ui-role="work-item"]');
      const hoverKey = itemEl?.dataset.uiKey ?? null;
      if (hoverKey && hoverKey !== t.lastHoveredKey) {
        t.itemHoverCount = (t.itemHoverCount ?? 0) + 1;
        t.hoveredItemKeys.add(hoverKey);
      }
      t.lastHoveredKey = hoverKey;
    };

    const stageEl = expStageRef.current;

    const handleScroll = () => {
      const now = performance.now();
      const t = telemetryRef.current;
      const curY = (stageEl?.scrollTop ?? 0) + window.scrollY;
      const curX = (stageEl?.scrollLeft ?? 0) + window.scrollX;
      const dy = Math.abs(curY - t.lastScrollY);
      const dx = Math.abs(curX - t.lastScrollX);
      if (dx + dy > 0) {
        t.scrollEventCount += 1;
        t.scrollDistancePx += dx + dy;
        t.lastScrollY = curY;
        t.lastScrollX = curX;
        recordActivity(now);
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const now = performance.now();
      const t = telemetryRef.current;
      const delta = Math.abs(e.deltaY) + Math.abs(e.deltaX);
      if (delta > 0) {
        t.scrollEventCount += 1;
        t.scrollDistancePx += delta;
        recordActivity(now);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const now = performance.now();
      const t = telemetryRef.current;
      recordActivity(now);
      if (t.firstActionAtMs === null) {
        t.firstActionAtMs = now;
      }
      t.keyPressCount += 1;
      pushTrace('key', now, e.key);

      // マウス専用統制：開発者スキップ・画面スキップ以外のキーボード操作・ページ内検索（Ctrl+F等）を無効化
      const isGlobalSkipKey =
        (e.ctrlKey && e.shiftKey && !e.altKey && (e.key.toLowerCase() === 'x' || e.code === 'KeyX')) ||
        (e.ctrlKey && e.shiftKey && e.altKey && (e.key.toLowerCase() === 'i' || e.code === 'KeyI'));
      const allowDevSkip = runtimeCtx.devMode || runtimeCtx.adminMode;
      const isDevSkipKey =
        isGlobalSkipKey ||
        (allowDevSkip &&
          (e.key === 'F9' ||
            e.key === 'F10' ||
            (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'c')));
      if (!isDevSkipKey) {
        const lower = e.key.toLowerCase();
        const isSearchShortcut =
          (e.ctrlKey || e.metaKey) &&
          (['f', 'g', 'k', 'p', 'a'].includes(lower) ||
            ['KeyF', 'KeyG', 'KeyK', 'KeyP', 'KeyA'].includes(e.code));
        const isNavOrActionKey =
          [
            'tab',
            'enter',
            ' ',
            'arrowup',
            'arrowdown',
            'arrowleft',
            'arrowright',
            'pageup',
            'pagedown',
            'home',
            'end',
            'f3',
            '/',
            "'"
          ].includes(lower) || ['F3', 'Slash', 'Quote'].includes(e.code);
        if (isSearchShortcut || isNavOrActionKey) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    };

    const handleBlur = () => {
      const now = performance.now();
      const t = telemetryRef.current;
      t.windowBlurCount = (t.windowBlurCount ?? 0) + 1;
      pushTrace('blur', now);
    };

    window.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    stageEl?.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      stageEl?.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('blur', handleBlur);
    };
  }, [stage, trialReady, activeTrial?.globalIndex]);

  useEffect(() => {
    if (!session) return;
    if (session.finishedAtIso) {
      saveSessionState(null);
      setSavedSession(null);
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem(IN_PROGRESS_SESSION_KEY);
        }
      } catch {
        // ignore storage errors
      }
    } else {
      // M3: 途中再開禁止のため localStorage へ巨大 JSON は保存せず，再読み込み検知用の軽量フラグのみ保持
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem(IN_PROGRESS_SESSION_KEY, '1');
        }
      } catch {
        // ignore storage errors
      }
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

  const galleryItemTitleMap = useMemo(
    () => Object.fromEntries(galleryItems.map(i => [i.id, i.title])),
    [galleryItems]
  );

  const galleryDomDiff = useMemo(() => {
    if (!galleryDomBaseline || !galleryDomCurrent) return null;
    return computeDomDiff(galleryDomBaseline, galleryDomCurrent);
  }, [galleryDomBaseline, galleryDomCurrent]);

  // ギャラリー画面のDOMスナップショットをレイアウト確定直後（double rAF）に自動計測（U32等のステップ切替も監視）
  useEffect(() => {
    if (stage !== 'gallery' || gallerySelectedItem !== null) return;
    if (!galleryDomOpen && galleryUi !== 'u00') return;

    let cancelRaf: (() => void) | null = null;
    let observer: MutationObserver | null = null;

    const runCapture = () => {
      cancelRaf = scheduleAfterLayoutPaint(() => {
        const root = galleryStageRef.current;
        if (!root) return;
        const snap = captureDomSnapshot(
          root,
          galleryUi,
          galleryDomain,
          galleryItems.map(i => i.id)
        );
        if (snap.visibleItemCount === 0 && snap.navContainer) {
          expNavFallbackRef.current[`gallery:${galleryUi}`] = {
            navContainer: snap.navContainer,
            navItems: snap.navItems,
            navParentAlign: snap.navParentAlign,
            navAreaRatio: snap.navAreaRatio
          };
        }
        const fallback =
          snap.visibleItemCount > 0 && !snap.navContainer
            ? expNavFallbackRef.current[`gallery:${galleryUi}`] ?? null
            : null;
        const enrichedSnap: DomLayoutSnapshot =
          fallback && fallback.navContainer
            ? (() => {
                const rel = computeRelativeRelation(fallback.navContainer, snap.listContainer);
                return {
                  ...snap,
                  navContainer: fallback.navContainer,
                  navItems:
                    Object.keys(snap.navItems).length > 0 ? snap.navItems : fallback.navItems,
                  navParentAlign:
                    snap.navParentAlign.length > 0 ? snap.navParentAlign : fallback.navParentAlign,
                  navAreaRatio: snap.navAreaRatio > 0 ? snap.navAreaRatio : fallback.navAreaRatio,
                  navToListRelation: rel.relation,
                  navToListAlignedEdges: rel.alignedEdges
                };
              })()
            : snap;

        setGalleryDomCurrent(enrichedSnap);
        if (galleryUi === 'u00') {
          setGalleryDomBaseline(prev => (prev === null || prev.uiId === 'u00' ? enrichedSnap : prev));
        }

        if (snap.visibleItemCount === 0 && !observer && typeof MutationObserver !== 'undefined') {
          observer = new MutationObserver(() => {
            if (root.querySelector('[data-ui-role="work-item"]')) {
              observer?.disconnect();
              observer = null;
              runCapture();
            }
          });
          observer.observe(root, { childList: true, subtree: true });
        }
      });
    };

    runCapture();
    return () => {
      cancelRaf?.();
      observer?.disconnect();
    };
  }, [stage, galleryUi, galleryChrome, galleryDomain, gallerySlot, galleryHit, gallerySelectedItem, galleryDomOpen, galleryItems]);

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

  // 本番実験中のDOM実測スナップショットをレイアウト確定直後（double rAF）に自動記録
  useEffect(() => {
    if (stage !== 'experiment' || !trialReady || !session || !activeTrial || !activeRecord) return;
    if (expSelectedItem !== null) return;
    const displayedUiId = activeRecord.revertedToBaseline
      ? 'u00'
      : activeTrial.initialDisplayUiId;
    const isTemporaryBaseline =
      activeTrial.isPractice || displayedUiId !== activeTrial.targetUiId;

    if (isTemporaryBaseline) {
      if (expPracticeBaselineRef.current) return;
    } else if (expDomSnapshotsRef.current[displayedUiId]) {
      return;
    }

    let cancelRaf: (() => void) | null = null;
    let observer: MutationObserver | null = null;

    const runCapture = () => {
      cancelRaf = scheduleAfterLayoutPaint(() => {
        const root = expStageRef.current;
        if (!root) return;
        const snap = captureDomSnapshot(
          root,
          displayedUiId,
          expDomain,
          expItems.map(i => i.id)
        );
        // M5: U32 Step 1（領域選択のみで項目が 0 件の状態）では確定せず，ナビ座標・領域ボタン群を退避し Step 2 の項目一覧描画を MutationObserver で監視して合体記録する
        if (snap.visibleItemCount === 0) {
          if (snap.navContainer) {
            expNavFallbackRef.current[displayedUiId] = {
              navContainer: snap.navContainer,
              navItems: snap.navItems,
              navParentAlign: snap.navParentAlign,
              navAreaRatio: snap.navAreaRatio
            };
          }
          if (!observer && typeof MutationObserver !== 'undefined') {
            observer = new MutationObserver(() => {
              if (root.querySelector('[data-ui-role="work-item"]')) {
                observer?.disconnect();
                observer = null;
                runCapture();
              }
            });
            observer.observe(root, { childList: true, subtree: true });
          }
          return;
        }
        const fallback = !snap.navContainer ? expNavFallbackRef.current[displayedUiId] ?? null : null;
        const enrichedSnap: DomLayoutSnapshot =
          fallback && fallback.navContainer
            ? (() => {
                const rel = computeRelativeRelation(fallback.navContainer, snap.listContainer);
                return {
                  ...snap,
                  navContainer: fallback.navContainer,
                  navItems:
                    Object.keys(snap.navItems).length > 0 ? snap.navItems : fallback.navItems,
                  navParentAlign:
                    snap.navParentAlign.length > 0 ? snap.navParentAlign : fallback.navParentAlign,
                  navAreaRatio: snap.navAreaRatio > 0 ? snap.navAreaRatio : fallback.navAreaRatio,
                  navToListRelation: rel.relation,
                  navToListAlignedEdges: rel.alignedEdges
                };
              })()
            : snap;

        if (isTemporaryBaseline) {
          expPracticeBaselineRef.current = enrichedSnap;
          return;
        }

        expDomSnapshotsRef.current[displayedUiId] = {
          blockIndex: activeTrial.blockIndex,
          snap: enrichedSnap
        };
        const baseSnap =
          expDomSnapshotsRef.current.u00?.snap ?? expPracticeBaselineRef.current ?? null;
        const summaries: Record<string, BlockDomSummary> = {};
        for (const [id, entry] of Object.entries(expDomSnapshotsRef.current)) {
          let prevSnap: DomLayoutSnapshot | null = null;
          if (entry.blockIndex === 0) {
            prevSnap = expPracticeBaselineRef.current;
          } else if (entry.blockIndex > 0) {
            const prevUiId = session.uiOrder[entry.blockIndex - 1];
            prevSnap = prevUiId ? expDomSnapshotsRef.current[prevUiId]?.snap ?? null : null;
          }
          summaries[id] = buildBlockDomSummary(
            id as UiVariantId,
            entry.blockIndex,
            entry.snap,
            baseSnap,
            prevSnap
          );
        }
        setSession(prev => (prev ? { ...prev, blockDomSummaries: summaries } : prev));
      });
    };

    runCapture();
    return () => {
      cancelRaf?.();
      observer?.disconnect();
    };
  }, [
    stage,
    trialReady,
    session?.currentTrialIndex,
    activeTrial,
    activeRecord?.revertedToBaseline,
    expDomain,
    expItems,
    expSelectedItem
  ]);

  const handleStartExperiment = (config: ExperimentConfig) => {
    clearCorrectPopupTimer();
    const cleanPid = config.participantId.trim() || generateParticipantCode();
    syncParticipantIdToUrl(cleanPid);
    setPendingConfig({ ...config, participantId: cleanPid });
    setStage('consent');
  };

  const handleConsentAndStart = (consentedAtIso: string, wasDebugSkipped = false) => {
    clearCorrectPopupTimer();
    const baseCfg = pendingConfig ?? draftConfig;
    const resolvedPid = baseCfg.participantId.trim() || generateParticipantCode();
    // 実験開始後は同一セッション中 ID を固定するため自動再発行フラグを解除
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(AUTO_PID_SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
    syncParticipantIdToUrl(resolvedPid);
    const cfg = { ...baseCfg, participantId: resolvedPid };
    const newSession: ExperimentSession = {
      ...createExperimentSession(cfg),
      consentedAtIso,
      startedAtIso: consentedAtIso,
      environment: captureEnvironmentMeta(),
      blockDomSummaries: {},
      debugSkipped: wasDebugSkipped || undefined
    };
    expDomSnapshotsRef.current = {};
    expPracticeBaselineRef.current = null;
    expNavFallbackRef.current = {};
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(IN_PROGRESS_SESSION_KEY, '1');
      }
    } catch {
      // ignore storage errors
    }
    startedTrialIdxRef.current = null;
    submittedTrialIdxRef.current = null;
    submittedEvalBlockRef.current = null;
    lastDebugSkipAtRef.current = 0;
    setLastTrialOutcomeLabel(null);
    setTrialReady(false);
    setActiveRecord(null);
    setSession(newSession);
    setPendingConfig(null);
    setStage('experiment');
  };

  const handleOpenGallery = (startUiId: UiVariantId) => {
    const allowedStart = GALLERY_CATALOG.some(u => u.id === startUiId)
      ? startUiId
      : GALLERY_CATALOG[0].id;
    setGalleryUi(allowedStart);
    setGallerySelectedItem(null);
    setGalleryFeedback('');
    setGalleryNotice('');
    setGalleryPickerOpen(false);
    setStage('gallery');
  };

  const handleResumeSession = () => {
    if (!savedSession) return;
    clearCorrectPopupTimer();
    startedTrialIdxRef.current = null;
    submittedTrialIdxRef.current = null;
    submittedEvalBlockRef.current = null;
    setLastTrialOutcomeLabel(null);
    setTrialReady(false);
    setActiveRecord(null);
    setSession(savedSession);
    if (savedSession.pendingEvaluationBlockIndex !== null) {
      setStage('evaluation');
    } else if (
      savedSession.currentTrialIndex >= savedSession.plannedTrials.length &&
      !savedSession.finalPreference
    ) {
      setStage('final-survey');
    } else {
      setStage('experiment');
    }
  };

  const handleDiscardSaved = () => {
    saveSessionState(null);
    setSavedSession(null);
  };

  const currentGalleryIdx = GALLERY_CATALOG.findIndex(u => u.id === galleryUi);
  const gallerySpec =
    GALLERY_CATALOG[currentGalleryIdx >= 0 ? currentGalleryIdx : 0] ??
    GALLERY_CATALOG[0];

  const switchGalleryUi = (nextId: UiVariantId) => {
    if (!GALLERY_CATALOG.some(u => u.id === nextId)) return;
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
    const now = performance.now();
    setActiveRecord(prev =>
      prev ? logRevertBaseline(mergeTelemetrySnapshot(prev, telemetryRef.current), now) : prev
    );
    setExpSelectedItem(null);
    setExpFeedback('');
  };

  const handleExpSubmitOption = (item: WorkItem, chosenOption: string) => {
    if (!session || !activeTrial || !activeRecord || !trialReady) return;
    if (submittedTrialIdxRef.current === activeTrial.globalIndex) return;
    const now = performance.now();
    const t = telemetryRef.current;
    const finalPause = now - t.lastActivityAtMs;
    if (finalPause > t.maxPauseMs) {
      t.maxPauseMs = finalPause;
    }
    computeTelemetryDerivedMetrics(t);
    const enrichedRecord = mergeTelemetrySnapshot(activeRecord, t);
    const outcome = evaluateOptionSubmit(
      enrichedRecord,
      activeTrial,
      item,
      chosenOption,
      now
    );

    if (!outcome.correct) {
      setActiveRecord(outcome.updatedRecord);
      if (outcome.reason === 'archived_item') {
        setExpFeedback('受付終了の記録です．一覧から現行項目を選択してください．');
      } else if (outcome.reason === 'wrong_item') {
        setExpFeedback('選んだ項目が違います．一覧へ戻り，上の課題バーの条件に合う項目を選び直してください．');
      } else {
        setExpFeedback('選んだ選択肢が違います．詳細の説明や上の課題バーを確認して選び直してください．');
      }
      return;
    }

    submittedTrialIdxRef.current = activeTrial.globalIndex;
    setActiveRecord(null);
    setExpFeedback('');

    const completedRecords = [...session.trialRecords, outcome.updatedRecord];
    const nextIndex = session.currentTrialIndex + 1;
    const nextTrial = session.plannedTrials[nextIndex] ?? null;

    const isEndOfRealBlock =
      !activeTrial.isPractice && (!nextTrial || nextTrial.blockIndex !== activeTrial.blockIndex);

    const finishedPractice = activeTrial.isPractice && Boolean(nextTrial && !nextTrial.isPractice);
    const outcomeText = finishedPractice
      ? '正解！設定を保存しました（すべての練習が終了しました）'
      : activeTrial.isPractice
        ? `正解！設定を保存しました（練習 ${activeTrial.withinBlockIndex + 1} 完了）`
        : `正解！設定を保存しました（課題 ${activeTrial.withinBlockIndex + 1} 完了）`;
    const popupText = isEndOfRealBlock
      ? '正解！この画面の課題が完了しました'
      : '正解！設定を保存しました';
    const completedBlockIndex = activeTrial.blockIndex;

    if (correctPopupTimerRef.current !== null) {
      window.clearTimeout(correctPopupTimerRef.current);
    }
    setCorrectPopupMessage(popupText);
    correctPopupTimerRef.current = window.setTimeout(() => {
      correctPopupTimerRef.current = null;
      setCorrectPopupMessage(null);
      setTrialReady(false);

      if (isEndOfRealBlock) {
        setLastTrialOutcomeLabel(null);
        setSession(prev =>
          prev
            ? {
                ...prev,
                trialRecords: completedRecords,
                currentTrialIndex: nextIndex,
                pendingEvaluationBlockIndex: completedBlockIndex
              }
            : prev
        );
        setStage('evaluation');
        return;
      }

      setLastTrialOutcomeLabel(outcomeText);
      setSession(prev =>
        prev
          ? {
              ...prev,
              trialRecords: completedRecords,
              currentTrialIndex: nextIndex
            }
          : prev
      );
    }, 450);
  };

  const triggerAutoUpload = (
    targetSession: ExperimentSession,
    options?: { isNoteUpdate?: boolean }
  ) => {
    setUploadResult({
      state: 'uploading',
      target: 'vercel-blob',
      message: '回答データをサーバへ自動送信しています...'
    });
    uploadSessionResult(targetSession, options).then(res => {
      setUploadResult(res);
    });
  };

  const handleEvaluationSubmit = (evaluation: BlockEvaluation) => {
    if (!session) return;
    if (
      submittedEvalBlockRef.current === evaluation.blockIndex ||
      session.evaluations.some(e => e.blockIndex === evaluation.blockIndex)
    ) {
      return;
    }
    submittedEvalBlockRef.current = evaluation.blockIndex;
    setTrialReady(false);
    setActiveRecord(null);
    setLastTrialOutcomeLabel(null);
    const updatedEvaluations = [...session.evaluations, evaluation];
    const allFinished = session.currentTrialIndex >= session.plannedTrials.length;

    const updatedSession: ExperimentSession = {
      ...session,
      evaluations: updatedEvaluations,
      pendingEvaluationBlockIndex: null,
      finishedAtIso: null
    };

    setSession(updatedSession);
    if (allFinished) {
      setStage('final-survey');
    } else {
      setStage('experiment');
    }
  };

  const handleFinalPreferenceSubmit = (response: FinalPreferenceSurveyResponse) => {
    if (!session) return;
    const allPointerTypes = Array.from(
      new Set(session.trialRecords.flatMap(r => r.pointerTypesUsed ?? []))
    );
    const completedSession: ExperimentSession = {
      ...session,
      environment: session.environment
        ? { ...session.environment, pointerTypesUsed: allPointerTypes }
        : captureEnvironmentMeta(),
      finalPreference: response,
      postExperimentNote: response.reasonNote || session.postExperimentNote || '',
      finishedAtIso: new Date().toISOString()
    };
    setSession(completedSession);
    if (runtimeCtx.isParticipantDirectMode) {
      saveCompletedLock(completedSession);
    }
    setStage('complete');
    triggerAutoUpload(completedSession);
  };

  // 実験サイト全体（同意・待機・試行・評価・最終アンケート・完了）で Ctrl+F / Cmd+F / F3 / クイック検索を常時ロック
  useEffect(() => {
    const isParticipantFlow =
      stage === 'consent' ||
      stage === 'experiment' ||
      stage === 'evaluation' ||
      stage === 'final-survey' ||
      stage === 'complete';
    if (!isParticipantFlow) return;

    const blockFindShortcuts = (e: KeyboardEvent) => {
      const lower = e.key.toLowerCase();
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      const isFindKey =
        (isCtrlOrCmd &&
          (['f', 'g', 'k', 'p'].includes(lower) ||
            ['KeyF', 'KeyG', 'KeyK', 'KeyP'].includes(e.code))) ||
        lower === 'f3' ||
        e.code === 'F3';

      const targetEl = e.target as HTMLElement | null;
      const isTypingField = Boolean(
        targetEl &&
          (targetEl.tagName === 'INPUT' ||
            targetEl.tagName === 'TEXTAREA' ||
            targetEl.tagName === 'SELECT' ||
            targetEl.isContentEditable)
      );
      const isQuickFindKey =
        !isTypingField &&
        !isCtrlOrCmd &&
        !e.altKey &&
        (lower === '/' || lower === "'" || e.code === 'Slash' || e.code === 'Quote');

      if (isFindKey || isQuickFindKey) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    window.addEventListener('keydown', blockFindShortcuts, true);
    return () => window.removeEventListener('keydown', blockFindShortcuts, true);
  }, [stage]);

  // 開発者用スキップ＆完了画面ショートカット：
  // Ctrl + Shift + X / Ctrl + Shift + Alt + I : 全URL・全画面で 1 画面スキップ
  // Ctrl + Shift + A : 完了画面から担当者用分析ダッシュボードを開く
  // C（または F9） / Shift + C（または F10）: ?dev=1 / ?admin=1 / /debug 時のみ有効
  useEffect(() => {
    const allowDevSkip = runtimeCtx.devMode || runtimeCtx.adminMode;

    const handleDebugHotkey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const isOpenAnalyticsShortcut =
        stage === 'complete' &&
        Boolean(session) &&
        e.ctrlKey &&
        e.shiftKey &&
        !e.altKey &&
        (e.key.toLowerCase() === 'a' || e.code === 'KeyA');
      if (isOpenAnalyticsShortcut) {
        e.preventDefault();
        setStage('analytics');
        return;
      }

      const isGlobalForceSkip =
        (e.ctrlKey &&
          e.shiftKey &&
          !e.altKey &&
          (e.key.toLowerCase() === 'x' || e.code === 'KeyX')) ||
        (e.ctrlKey &&
          e.shiftKey &&
          e.altKey &&
          (e.key.toLowerCase() === 'i' || e.code === 'KeyI'));

      if (!isGlobalForceSkip && !allowDevSkip) return;

      const targetEl = e.target as HTMLElement | null;
      if (
        !isGlobalForceSkip &&
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.tagName === 'SELECT' ||
          targetEl.isContentEditable)
      ) {
        return;
      }
      const noCtrlMetaAlt = !e.ctrlKey && !e.metaKey && !e.altKey;
      const isSkipOne =
        !isGlobalForceSkip &&
        (e.key === 'F9' || (noCtrlMetaAlt && !e.shiftKey && e.key.toLowerCase() === 'c'));
      const isSkipBlock =
        isGlobalForceSkip ||
        e.key === 'F10' ||
        (noCtrlMetaAlt && e.shiftKey && e.key.toLowerCase() === 'c');
      if (!isSkipOne && !isSkipBlock) return;
      const skipNow = performance.now();
      if (skipNow - lastDebugSkipAtRef.current < 350) {
        e.preventDefault();
        return;
      }
      lastDebugSkipAtRef.current = skipNow;

      if (stage === 'consent' && isGlobalForceSkip) {
        e.preventDefault();
        handleConsentAndStart(new Date().toISOString(), true);
        return;
      }

      if (stage === 'experiment' && session && activeTrial) {
        if (correctPopupTimerRef.current !== null) {
          e.preventDefault();
          return;
        }
        if (isSkipOne) {
          e.preventDefault();
          const now = performance.now();
          const baseRec = activeRecord
            ? mergeTelemetrySnapshot(activeRecord, telemetryRef.current)
            : createTrialRecord(
                activeTrial,
                session.config.chromeMode,
                now,
                session.config.instructionMode ?? 'accuracy-priority'
              );
          const skippedRecord: TrialRecord = {
            ...baseRec,
            completedAtMs: now,
            totalMs: Math.max(0, Math.round(now - baseRec.startedAtMs)),
            isDebugSkipped: true
          };
          const completedRecords = [...session.trialRecords, skippedRecord];
          const nextIndex = session.currentTrialIndex + 1;
          const nextTrial = session.plannedTrials[nextIndex] ?? null;
          const isEndOfRealBlock =
            !activeTrial.isPractice && (!nextTrial || nextTrial.blockIndex !== activeTrial.blockIndex);

          submittedTrialIdxRef.current = activeTrial.globalIndex;
          setTrialReady(false);
          setActiveRecord(null);
          setLastTrialOutcomeLabel(null);
          if (isEndOfRealBlock) {
            setSession({
              ...session,
              debugSkipped: true,
              trialRecords: completedRecords,
              currentTrialIndex: nextIndex,
              pendingEvaluationBlockIndex: activeTrial.blockIndex
            });
            setStage('evaluation');
          } else {
            setSession({
              ...session,
              debugSkipped: true,
              trialRecords: completedRecords,
              currentTrialIndex: nextIndex
            });
          }
        } else if (isSkipBlock) {
          e.preventDefault();
          const now = performance.now();
          const blockIdx = activeTrial.blockIndex;
          const skipped: TrialRecord[] = [];
          let nextIndex = session.currentTrialIndex;
          while (
            nextIndex < session.plannedTrials.length &&
            session.plannedTrials[nextIndex].blockIndex === blockIdx
          ) {
            const tr = session.plannedTrials[nextIndex];
            const baseRec =
              nextIndex === session.currentTrialIndex && activeRecord
                ? mergeTelemetrySnapshot(activeRecord, telemetryRef.current)
                : createTrialRecord(
                    tr,
                    session.config.chromeMode,
                    now,
                    session.config.instructionMode ?? 'accuracy-priority'
                  );
            skipped.push({
              ...baseRec,
              completedAtMs: now,
              totalMs: Math.max(0, Math.round(now - baseRec.startedAtMs)),
              isDebugSkipped: true
            });
            nextIndex++;
          }
          if (skipped.length > 0 && nextIndex > 0) {
            submittedTrialIdxRef.current = session.plannedTrials[nextIndex - 1].globalIndex;
          }
          setTrialReady(false);
          setActiveRecord(null);
          setLastTrialOutcomeLabel(null);
          const completedRecords = [...session.trialRecords, ...skipped];
          if (activeTrial.isPractice) {
            setSession({
              ...session,
              debugSkipped: true,
              trialRecords: completedRecords,
              currentTrialIndex: nextIndex
            });
          } else {
            setSession({
              ...session,
              debugSkipped: true,
              trialRecords: completedRecords,
              currentTrialIndex: nextIndex,
              pendingEvaluationBlockIndex: blockIdx
            });
            setStage('evaluation');
          }
        }
      } else if (
        stage === 'evaluation' &&
        session &&
        session.pendingEvaluationBlockIndex !== null &&
        (isSkipOne || isSkipBlock)
      ) {
        e.preventDefault();
        const blockIdx = session.pendingEvaluationBlockIndex;
        const blockUiId = session.uiOrder[blockIdx];
        const revertedInBlock = session.trialRecords.some(
          r => !r.isPractice && r.blockIndex === blockIdx && r.revertedToBaseline
        );
        const debugEval = buildEvaluationRecord(
          blockIdx,
          blockUiId,
          blockUiId === 'u00' ? 'static' : session.config.triggerMode,
          revertedInBlock,
          {
            easeRating: 4,
            predictabilityRating: 4,
            naturalnessRating: 4
          },
          '[DEBUG_SKIP]',
          undefined,
          { adoptionDecision: 'keep', impressionTags: [], isDebugSkipped: true }
        );
        handleEvaluationSubmit(debugEval);
      } else if (stage === 'final-survey' && session && (isSkipOne || isSkipBlock)) {
        e.preventDefault();
        const firstUi = session.uiOrder[0] ?? 'u00';
        const lastUi = session.uiOrder[session.uiOrder.length - 1] ?? firstUi;
        handleFinalPreferenceSubmit({
          favoriteUiId: firstUi,
          fastestUiId: firstUi,
          easiestUiId: firstUi,
          hardestUiId: lastUi,
          reasonNote: '[DEBUG_SKIP]',
          isDebugSkipped: true,
          submittedAtIso: new Date().toISOString()
        });
      }
    };

    window.addEventListener('keydown', handleDebugHotkey);
    return () => window.removeEventListener('keydown', handleDebugHotkey);
  }, [runtimeCtx.devMode, runtimeCtx.adminMode, stage, session, activeTrial, activeRecord]);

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

  if (stage === 'consent') {
    const cfg = pendingConfig ?? draftConfig;
    const totalTrials = cfg.practiceCount + cfg.enabledUiIds.length * cfg.trialsPerBlock;
    const estMinutes = Math.max(
      5,
      Math.round(totalTrials * 0.3 + cfg.enabledUiIds.length * 0.4)
    );
    return (
      <ConsentGate
        config={cfg}
        totalTrials={totalTrials}
        estMinutes={estMinutes}
        showAdminBack={isResearcherView}
        wasResetOnReload={wasResetOnReload}
        onConsentAndStart={handleConsentAndStart}
        onBackToWorkbench={() => {
          setPendingConfig(null);
          setStage('workbench');
        }}
      />
    );
  }

  if (stage === 'gallery') {
    const safeIdx = currentGalleryIdx >= 0 ? currentGalleryIdx : 0;
    const prevUi =
      GALLERY_CATALOG[
        (safeIdx - 1 + GALLERY_CATALOG.length) % GALLERY_CATALOG.length
      ];
    const nextUi =
      GALLERY_CATALOG[(safeIdx + 1) % GALLERY_CATALOG.length];

    return (
      <div className="relative min-h-screen">
        <div ref={galleryStageRef}>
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
        </div>

        <div className="fixed left-5 bottom-5 z-50 w-[440px] max-w-[calc(100vw-2.5rem)]">
          {galleryPickerOpen && (
            <div className="mb-2.5 max-h-[60vh] overflow-y-auto rounded-[20px] bg-white p-4 shadow-[0_16px_44px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.06] space-y-3">
              <div className="flex items-center justify-between px-1 text-sm">
                <span className="font-semibold text-zinc-950">全{GALLERY_CATALOG.length}種UI切替</span>
                <span className="text-zinc-500">クリックで切替</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {GALLERY_CATALOG.map(spec => {
                  const active = spec.id === galleryUi;
                  const isAdopted = ACTIVE_EXPERIMENT_UI_IDS.includes(spec.id);
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => switchGalleryUi(spec.id)}
                      className={`ui-control rounded-xl px-3 py-2 text-left text-sm cursor-pointer ${
                        active
                          ? 'bg-zinc-900 text-white font-semibold'
                          : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span>{spec.id.toUpperCase()}：{spec.shortLabel}</span>
                        {!isAdopted && (
                          <span className={`text-sm ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>
                            不採用
                          </span>
                        )}
                      </div>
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
            className="rounded-[20px] bg-white p-4 shadow-[0_12px_36px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.06] space-y-3 text-zinc-900"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="前のUI"
                  onClick={() => switchGalleryUi(prevUi.id)}
                  className="ui-control rounded-xl bg-[#f4f4f5] p-2 hover:bg-zinc-200/80 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryPickerOpen(prev => !prev)}
                  className="ui-control inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>{gallerySpec.id.toUpperCase()}：{gallerySpec.shortLabel}</span>
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="次のUI"
                  onClick={() => switchGalleryUi(nextUi.id)}
                  className="ui-control rounded-xl bg-[#f4f4f5] p-2 hover:bg-zinc-200/80 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStage('workbench')}
                className="ui-control rounded-xl bg-[#f4f4f5] px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
              >
                選定画面へ戻る
              </button>
            </div>

            <div className="rounded-xl bg-[#f4f4f5] px-3 py-2 text-sm text-zinc-800 flex items-center gap-2 flex-wrap">
              <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-sm font-semibold text-white">
                {galleryMission.taskTypeLabel}
              </span>
              <span className="font-medium text-zinc-900">{galleryMission.fullInstruction}</span>
            </div>

            {galleryNotice && (
              <div className="rounded-xl bg-blue-50 px-3 py-1.5 text-sm font-medium text-[#1d4ed8]">
                {galleryNotice}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <button
                type="button"
                onClick={() => setGalleryHit(prev => !prev)}
                className={`ui-control rounded-xl px-3 py-1.5 font-medium whitespace-nowrap cursor-pointer ${
                  galleryHit
                    ? 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
                    : 'bg-amber-50 text-amber-950 font-semibold'
                }`}
              >
                推薦：{galleryHit ? '的中 (Hit)' : '外れ (Miss)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setGallerySlot(prev => prev + 1);
                  setGallerySelectedItem(null);
                  setGalleryNotice('');
                }}
                className="ui-control inline-flex items-center gap-1 rounded-xl bg-[#f4f4f5] px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>課題入替</span>
              </button>
              <button
                type="button"
                onClick={() => setGalleryDomOpen(prev => !prev)}
                className={`ui-control inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-medium whitespace-nowrap cursor-pointer ${
                  galleryDomOpen
                    ? 'bg-zinc-900 text-white font-semibold'
                    : 'bg-[#f4f4f5] text-zinc-700 hover:bg-zinc-200/80'
                }`}
              >
                <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                <span>DOM差分計測</span>
              </button>
            </div>
          </aside>
        </div>

        {galleryDomOpen && (
          <DomDiffInspector
            currentUiId={galleryUi}
            baselineSnapshot={galleryDomBaseline}
            currentSnapshot={galleryDomCurrent}
            diff={galleryDomDiff}
            itemTitleMap={galleryItemTitleMap}
            onCaptureBaselineHere={() => {
              const root = galleryStageRef.current;
              if (!root) return;
              const snap = captureDomSnapshot(
                root,
                galleryUi,
                galleryDomain,
                galleryItems.map(i => i.id)
              );
              setGalleryDomBaseline(snap);
              setGalleryDomCurrent(snap);
            }}
            onJumpToU00Baseline={() => {
              setGalleryDomBaseline(null);
              switchGalleryUi('u00');
            }}
            onClose={() => setGalleryDomOpen(false)}
          />
        )}
      </div>
    );
  }

  if (stage === 'experiment' && session && activeTrial) {
    const totalInBlock = activeTrial.isPractice
      ? session.config.practiceCount
      : session.config.trialsPerBlock;

    const displayedUiId = activeRecord?.revertedToBaseline
      ? 'u00'
      : activeTrial.initialDisplayUiId;

    const progressLabel = `${activeTrial.withinBlockIndex + 1} / ${totalInBlock}`;
    const instructionMode = session.config.instructionMode ?? 'accuracy-priority';

    return (
      <div className="flex h-screen flex-col overflow-hidden bg-[#f3f3f4]">
        <CornerMissionWidget
          trial={activeTrial}
          record={activeRecord}
          instructionMode={instructionMode}
          blockProgressLabel={progressLabel}
          withinBlockIndex={activeTrial.withinBlockIndex}
          totalInBlock={totalInBlock}
          isReadyGateOpen={!trialReady}
          devMode={runtimeCtx.devMode}
          canAbort={isResearcherView}
          onRevertToBaseline={handleExpRevert}
          onAbortExperiment={() => {
            clearCorrectPopupTimer();
            setStage('workbench');
          }}
        />

        <div className="relative flex-1 overflow-hidden">
          <div
            ref={expStageRef}
            aria-hidden={!trialReady}
            className={`exp-stage-host h-full overflow-y-auto ${
              trialReady && !correctPopupMessage ? '' : 'pointer-events-none select-none'
            }`}
          >
            <AdaptiveStageRouter
              key={`exp-${activeTrial.globalIndex}-${displayedUiId}`}
              uiId={displayedUiId}
              chromeMode={activeTrial.isPractice ? 'controlled-neutral' : session.config.chromeMode}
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
                setActiveRecord(prev => (prev ? logBackToList(prev) : prev));
              }}
              onSubmitOption={handleExpSubmitOption}
            />
          </div>

          {correctPopupMessage && (
            <div
              data-testid="correct-popup"
              role="status"
              aria-live="polite"
              className="animate-panel-reveal pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-zinc-950/12"
            >
              <div className="inline-flex items-center gap-3 rounded-2xl bg-white px-7 py-5 text-lg font-semibold text-[#166534] shadow-[0_14px_36px_rgba(0,0,0,0.16)] ring-2 ring-[#86efac]">
                <CheckSquare className="h-6 w-6 shrink-0 text-[#15803d]" aria-hidden="true" />
                <span>{correctPopupMessage}</span>
              </div>
            </div>
          )}

          <TrialReadyGate
            isOpen={!trialReady}
            blockIndex={activeTrial.blockIndex}
            totalBlocks={session.uiOrder.length}
            withinBlockIndex={activeTrial.withinBlockIndex}
            totalInBlock={totalInBlock}
            isPractice={activeTrial.isPractice}
            lastOutcomeLabel={lastTrialOutcomeLabel}
            onStartTrial={handleBeginActiveTrial}
          />
        </div>
      </div>
    );
  }

  if (stage === 'evaluation' && session && session.pendingEvaluationBlockIndex !== null) {
    const blockIdx = session.pendingEvaluationBlockIndex;
    const blockUiId = session.uiOrder[blockIdx];
    const revertedInBlock = session.trialRecords.some(
      r => !r.isPractice && r.blockIndex === blockIdx && r.revertedToBaseline
    );
    const completedBlockTrials = session.trialRecords.filter(
      r => !r.isPractice && r.blockIndex === blockIdx && r.completedAtMs !== null
    );
    const allBlockTrialsCorrect =
      completedBlockTrials.length >= session.config.trialsPerBlock &&
      completedBlockTrials.every(r => !r.isDebugSkipped);
    const previewMission =
      session.plannedTrials.find(t => !t.isPractice && t.blockIndex === blockIdx)?.mission ??
      buildMissionForSlot('eval-bg', 0);
    const previewItems = buildItemsForDomain(
      previewMission,
      previewMission.domain,
      `eval-bg-${blockIdx}`
    );
    const previewAllItems = buildAllItemsSnapshot(previewMission, `eval-bg-${blockIdx}`);

    return (
      <div className="relative h-screen w-screen overflow-hidden bg-[#f3f3f4]">
        <div
          aria-hidden="true"
          className="h-full w-full overflow-hidden blur-[8px] pointer-events-none select-none opacity-85"
        >
          <AdaptiveStageRouter
            uiId={blockUiId}
            chromeMode={session.config.chromeMode}
            activeDomain={previewMission.domain}
            items={previewItems}
            allItems={previewAllItems}
            mission={previewMission}
            isHit={true}
            selectedItem={null}
            errorFeedback=""
            onSelectDomain={() => {}}
            onOpenItem={() => {}}
            onBackToList={() => {}}
            onSubmitOption={() => {}}
          />
        </div>
        <EvaluationSheet
          key={`eval-${blockIdx}`}
          blockIndex={blockIdx}
          totalBlocks={session.uiOrder.length}
          uiId={blockUiId}
          triggerMode={blockUiId === 'u00' ? 'static' : session.config.triggerMode}
          revertedInBlock={revertedInBlock}
          completedTrialCount={session.config.trialsPerBlock}
          allTrialsCorrect={allBlockTrialsCorrect}
          onSubmit={handleEvaluationSubmit}
        />
      </div>
    );
  }

  if ((stage === 'final-survey' || stage === 'complete') && session) {
    const isCompleteModalOpen = stage === 'complete';
    return (
      <div
        className={
          isCompleteModalOpen
            ? 'relative min-h-screen w-full overflow-hidden bg-[#f3f3f4]'
            : undefined
        }
      >
        <div
          aria-hidden={isCompleteModalOpen || undefined}
          className={
            isCompleteModalOpen
              ? 'h-screen w-full overflow-hidden pointer-events-none select-none opacity-65'
              : undefined
          }
        >
          <FinalPreferenceSurvey
            uiOrder={session.uiOrder}
            onSubmit={handleFinalPreferenceSubmit}
          />
        </div>
        {isCompleteModalOpen && (
          <ParticipantCompleteView
            session={session}
            uploadResult={uploadResult}
            showResearcherLink={isResearcherView}
            alreadySubmittedLock={alreadySubmittedLock}
            onRetryUpload={() => triggerAutoUpload(session)}
            onOpenResearcherAnalytics={() => setStage('analytics')}
          />
        )}
      </div>
    );
  }

  if (stage === 'analytics' && session) {
    return (
      <AnalyticsView
        session={session}
        uploadResult={uploadResult}
        onReturnWorkbench={() => {
          setSession(null);
          setStage('workbench');
        }}
      />
    );
  }

  return null;
}
