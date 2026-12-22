export type DomainAreaId =
  | 'announcements'
  | 'courses'
  | 'submissions'
  | 'evaluations'
  | 'alerts';

// 酷似・重複の整理と研究軸補完（21種）：
// - U10（U00酷似・U09劣位）と U14（右下HUD競合）を除外
// - U18（カンバンU02酷似）を U03 カレンダー予定表へ統合刷新
// - U21（吹出し案内）を U09 エフェメラル基準群へ，U23（変更前後確認ガード）を U20 段階ウィザードへ統合
// - U19 を「画面遷移ゼロ・行内展開アコーディオン（ToggleDesk）」へ刷新し，U24「周辺減光（FocusDim）」および AI独自考案 U25「双焦点レンズ（BifocalLens）」を追加
export type UiVariantId =
  | 'u00'
  | 'u01'
  | 'u02'
  | 'u03'
  | 'u04'
  | 'u05'
  | 'u06'
  | 'u07'
  | 'u08'
  | 'u09'
  | 'u11'
  | 'u12'
  | 'u13'
  | 'u15'
  | 'u16'
  | 'u17'
  | 'u19'
  | 'u20'
  | 'u22'
  | 'u24'
  | 'u25'
  | 'u26'
  | 'u27'
  | 'u28'
  | 'u29'
  | 'u30'
  | 'u31'
  | 'u32'
  | 'u33'
  | 'u34';

export type UiGroupCategory =
  | '基準モデル'
  | 'ナビ・構造転換'
  | '時間・空間再編'
  | '密度・操作部品'
  | '探索・単一集中'
  | '強調・順序・介入';

export type UiChangeAxis =
  | 'baseline'
  | 'visual-surface'
  | 'interaction-structure'
  | 'hybrid'
  | 'prediction';

export interface BlockDomSummary {
  uiId: UiVariantId;
  blockIndex: number;
  capturedAtIso: string;
  // C. Self DOM & Visual Surface Features
  viewportWidth?: number;
  viewportHeight?: number;
  navToListRelation: string;
  navToListAlignedEdges?: string[];
  navParentAlign?: string[];
  listParentAlign?: string[];
  navAreaRatio?: number;
  listAreaRatio?: number;
  listColumnCount?: number;
  visibleItemCount: number;
  inViewportItemCount?: number;
  interactiveElementCount?: number;
  meanItemWidthPx?: number;
  meanItemHeightPx?: number;
  meanItemAreaNorm?: number;
  meanFontSizePx?: number;
  meanBorderWidthPx?: number;
  meanBorderRadiusPx?: number;
  shadowedItemRatio?: number;
  meanItemContrastRatio?: number | null;
  minItemOpacity: number;
  maxBackdropBlurPx: number;
  hasBannerInsert?: boolean;
  // A. Diff vs Baseline U00 (Geometry + Alignment Graph + Visibility)
  navShiftDistPx: number | null;
  navShiftNorm?: number | null;
  navItemMeanShiftPx?: number | null;
  meanItemShiftPx: number | null;
  meanItemShiftNorm?: number | null;
  meanItemShiftDyPx?: number | null;
  maxItemShiftPx?: number | null;
  meanItemAreaRatio?: number | null;
  navRelationChanged?: boolean | null;
  alignmentChangeRatio: number | null;
  alignmentEdgeChangeRatio?: number | null;
  parentChildAlignChangeRatio?: number | null;
  hiddenItemRatio: number | null;
  outOfViewportAddedCount?: number | null;
  // B. Sequential Transition Diff vs Previous Block UI (Williams adjacent pair A -> B)
  prevUiId?: UiVariantId | null;
  prevNavShiftDistPx?: number | null;
  prevNavShiftNorm?: number | null;
  prevMeanItemShiftPx?: number | null;
  prevMeanItemShiftNorm?: number | null;
  prevAlignmentChangeRatio?: number | null;
  prevAlignmentEdgeChangeRatio?: number | null;
  prevParentChildAlignChangeRatio?: number | null;
  prevNavRelationChanged?: boolean | null;
  prevHiddenDelta?: number | null;
  // Full Compact Alignment Graph for downstream graph-distance recomputation
  alignmentGraph?: {
    viewport: { w: number; h: number };
    navToList: { relation: string; alignedEdges: string[] };
    nodes: Array<{
      id: string;
      x: number;
      y: number;
      w: number;
      h: number;
      visibleInViewport: boolean;
      opacity: number;
      parentAlign: string[];
    }>;
    siblingEdges: Array<{
      from: string;
      to: string;
      relation: string;
      alignedEdges: string[];
    }>;
  };
}

export type TriggerMode = 'static' | 'history-triggered';

export type ChromeMode = 'distinct-identities' | 'controlled-neutral';

export type InstructionMode = 'accuracy-priority' | 'standard-pace';

export type BaselineOrderMode = 'fixed-first' | 'balanced-random';

export type CornerAnchor = 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';

export interface UiCatalogSpec {
  id: UiVariantId;
  shortLabel: string;
  name: string;
  brandTitle: string;
  brandTagline: string;
  category: UiGroupCategory;
  referenceModel: string;
  accentHex: string;
  surfaceNote: string;
  summary: string;
  rationale: string;
  addedReason: string;
  usesRecommendation: boolean;
  changeAxis: UiChangeAxis;
  traits: {
    navTopology:
      | 'left-rail'
      | 'top-tabs'
      | 'minimal-header'
      | 'tri-pane'
      | 'command'
      | 'focus-stage'
      | 'drawer-top'
      | 'miller-cols'
      | 'chat-thread'
      | 'wizard-funnel'
      | 'faceted-hub'
      | 'floating-glass'
      | 'brutal-poster'
      | 'dark-console'
      | 'soft-tactile'
      | 'slide-drawer'
      | 'metric-tiles';
    density: 'standard' | 'compact' | 'spacious';
    fontScale: 'standard' | 'large';
    adaptationMechanism: string;
  };
}

export interface WorkItem {
  id: string;
  domain: DomainAreaId;
  title: string;
  contextLabel: string;
  statusLabel: string;
  urgency: 'urgent' | 'normal' | 'done' | 'archive';
  dateLabel: string;
  description: string;
  isArchived: boolean;
  settingLabel: string;
  options: string[];
  currentOption: string;
}

export type TaskType = 'compare-pick' | 'slot-match' | 'open-branch';

export type TargetRowZone = 'top' | 'mid' | 'bottom';

export interface TaskMission {
  id: string;
  taskType: TaskType;
  taskTypeLabel: string;
  domain: DomainAreaId;
  targetItemId: string;
  targetTitle: string;
  decoyItemId: string;
  settingLabel: string;
  targetOption: string;
  targetDateLabel?: string;
  targetVerdict?: string;
  targetRowZone?: TargetRowZone;
  targetOptionSlot?: 1 | 2 | 3;
  cueBadge: string;
  shortGoal: string;
  fullInstruction: string;
}

export interface PlannedTrial {
  globalIndex: number;
  blockIndex: number;
  withinBlockIndex: number;
  targetUiId: UiVariantId;
  initialDisplayUiId: UiVariantId;
  initialDomain?: DomainAreaId;
  isPostTrigger: boolean;
  triggerMode: TriggerMode;
  isPractice: boolean;
  isHit: boolean;
  canRevert: boolean;
  mission: TaskMission;
}

export interface TrialActionEvent {
  tMs: number;
  type: 'click' | 'nav' | 'open_item' | 'back_list' | 'option' | 'submit_wrong' | 'submit_ok' | 'revert' | 'scroll' | 'key' | 'blur' | 'recheck';
  detail?: string;
  x?: number;
  y?: number;
}

/** 20Hz（50ms間隔）サンプリングの生マウス軌跡 [tMs, x, y] */
export type PointerSample = [number, number, number];

export interface ClickEventLog {
  tMs: number;
  x: number;
  y: number;
  pointerType: string;
  targetRole?: string;
  targetKey?: string;
  targetLabel?: string;
  targetRect?: [number, number, number, number];
}

export interface SessionEnvironment {
  userAgent: string;
  platform: string;
  devicePixelRatio: number;
  screenWidth: number;
  screenHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  maxTouchPoints: number;
  pointerTypesUsed: string[];
}

export interface TrialTelemetrySnapshot {
  totalMouseClicks: number;
  mouseDistancePx: number;
  mouseDirectionChanges: number;
  scrollEventCount: number;
  scrollDistancePx: number;
  keyPressCount: number;
  hesitationPauseCount: number;
  maxPauseMs: number;
  optionChangeClicks: number;
  firstActionAtMs: number | null;
  firstPointerMoveLatencyMs?: number | null;
  windowBlurCount?: number;
  clickIntervalMeanMs?: number | null;
  itemHoverCount?: number;
  uniqueItemsHovered?: number;
  pointerTypesUsed?: string[];
  startClickPos?: [number, number] | null;
  optimalMouseDistancePx?: number | null;
  mousePathEfficiencyRatio?: number | null;
  maxDeviationPx?: number | null;
  meanSegmentDeviationPx?: number | null;
  pointerTrajectory?: PointerSample[];
  clickEvents?: ClickEventLog[];
  actionTrace?: TrialActionEvent[];
}

export interface TrialRecord {
  globalIndex: number;
  blockIndex: number;
  withinBlockIndex: number;
  targetUiId: UiVariantId;
  displayedUiId: UiVariantId;
  completedUiId: UiVariantId;
  triggerMode: TriggerMode;
  chromeMode: ChromeMode;
  instructionMode: InstructionMode;
  isPostTrigger: boolean;
  isPractice: boolean;
  isHit: boolean;
  canRevert: boolean;
  revertedToBaseline: boolean;
  revertAtMs: number | null;
  missionId: string;
  taskType: TaskType;
  targetRowZone?: TargetRowZone;
  targetOptionSlot?: 1 | 2 | 3;
  initialDomain?: DomainAreaId;
  domainTabDistance?: number;
  targetDomain: DomainAreaId;
  targetItemId: string;
  targetOption: string;
  instructionShownAtMs: number;
  readyWaitMs?: number | null;
  readTimeMs: number | null;
  startedAtMs: number;
  firstPointerMoveLatencyMs?: number | null;
  firstActionAtMs: number | null;
  firstActionLatencyMs: number | null;
  firstTargetDomainAtMs: number | null;
  firstTargetItemAtMs: number | null;
  completedAtMs: number | null;
  totalMs: number | null;
  totalMouseClicks: number;
  mouseDistancePx: number;
  mouseDirectionChanges: number;
  scrollEventCount: number;
  scrollDistancePx: number;
  keyPressCount: number;
  hesitationPauseCount: number;
  maxPauseMs: number;
  navClicks: number;
  itemOpenClicks: number;
  backToListClicks: number;
  optionChangeClicks: number;
  wrongItemSubmits: number;
  wrongOptionSubmits: number;
  archiveErrors: number;
  decoyClicks: number;
  instructionRecheckCount: number;
  missionToggleCount: number;
  usedShortcut: boolean;
  windowBlurCount?: number;
  clickIntervalMeanMs?: number | null;
  viewportWidth?: number;
  viewportHeight?: number;
  itemHoverCount?: number;
  uniqueItemsHovered?: number;
  pointerTypesUsed?: string[];
  startClickPos?: [number, number] | null;
  optimalMouseDistancePx?: number | null;
  mousePathEfficiencyRatio?: number | null;
  maxDeviationPx?: number | null;
  meanSegmentDeviationPx?: number | null;
  pointerTrajectory?: PointerSample[];
  clickEvents?: ClickEventLog[];
  actionTrace?: TrialActionEvent[];
  isDebugSkipped?: boolean;
}

export interface SurveyAnswerChangeEvent {
  tMs: number;
  question: string;
  from: string | null;
  to: string;
}

export interface SurveyHoverEvent {
  tMs: number;
  uiId: UiVariantId;
  source: 'choice' | 'gallery';
}

export interface SurveyTelemetry {
  durationMs: number;
  mouseDistancePx: number;
  mouseDirectionChanges: number;
  hesitationPauseCount: number;
  maxPauseMs: number;
  clickCount: number;
  answerChangeCount: number;
  answerChangeTrace: SurveyAnswerChangeEvent[];
  zoomCount?: number;
  zoomedUiIds?: UiVariantId[];
  hoveredUiCount?: number;
  uniqueUisHovered?: number;
  hoverTrace?: SurveyHoverEvent[];
  pointerTrajectory?: PointerSample[];
}

export type AdoptionDecision = 'keep' | 'keep-with-guide' | 'revert';

export interface BlockEvaluation {
  blockIndex: number;
  uiId: UiVariantId;
  triggerMode: TriggerMode;
  revertedInBlock: boolean;
  easeRating: number;
  findabilityRating: number | null;
  predictabilityRating: number | null;
  controlRating: number | null;
  preferenceRating: number | null;
  naturalnessRating: number;
  meanScore: number;
  evaluationDurationMs?: number | null;
  surveyTelemetry?: SurveyTelemetry;
  isDebugSkipped?: boolean;
  adoptionDecision?: AdoptionDecision;
  impressionTags?: string[];
  positiveTags?: string[];
  negativeTags?: string[];
  triggerPerceptionNote?: string;
  comment: string;
  submittedAtIso: string;
}

export interface ExperimentConfig {
  participantId: string;
  seed: string;
  enabledUiIds: UiVariantId[];
  trialsPerBlock: number;
  practiceCount: number;
  includeMissTrials: boolean;
  triggerMode: TriggerMode;
  chromeMode: ChromeMode;
  instructionMode?: InstructionMode;
  baselineOrderMode?: BaselineOrderMode;
}

export interface FinalPreferenceSurveyResponse {
  favoriteUiId: UiVariantId;
  fastestUiId?: UiVariantId;
  easiestUiId: UiVariantId;
  hardestUiId: UiVariantId;
  preferredLayoutStyle?: 'list-table' | 'card-board' | 'no-preference';
  preferredDensityStyle?: 'compact' | 'spacious' | 'no-preference';
  portalUsageFrequency?: 'daily' | 'weekly' | 'monthly-or-less';
  operationStyle?: 'speed' | 'balanced' | 'accuracy';
  uiChangeAttitude?: 'adapt-easily' | 'neutral' | 'prefer-unchanged';
  preferredMenuPosition?: 'left' | 'top' | 'no-preference';
  ageGroup?: 'under-20' | '20-24' | '25-29' | '30-plus' | 'no-answer';
  gender?: 'male' | 'female' | 'other' | 'no-answer';
  handedness?: 'right' | 'left' | 'both';
  pointingDevice?: 'mouse' | 'trackpad' | 'other';
  reasonNote: string;
  finalSurveyDurationMs?: number | null;
  surveyTelemetry?: SurveyTelemetry;
  isDebugSkipped?: boolean;
  submittedAtIso: string;
}

export interface ExperimentSession {
  schemaVersion: string;
  config: ExperimentConfig;
  uiOrder: UiVariantId[];
  williamsOrderRow?: number;
  plannedTrials: PlannedTrial[];
  currentTrialIndex: number;
  pendingEvaluationBlockIndex: number | null;
  trialRecords: TrialRecord[];
  evaluations: BlockEvaluation[];
  consentedAtIso?: string | null;
  finalPreference?: FinalPreferenceSurveyResponse | null;
  postExperimentNote?: string;
  environment?: SessionEnvironment;
  blockDomSummaries?: Record<string, BlockDomSummary>;
  debugSkipped?: boolean;
  startedAtIso: string;
  finishedAtIso: string | null;
}

export interface UiSummaryMetric {
  uiId: UiVariantId;
  trialCount: number;
  meanTotalMs: number | null;
  pureAdaptedMeanMs: number | null;
  meanFirstActionMs: number | null;
  meanReadTimeMs: number | null;
  meanMouseClicks: number | null;
  meanMouseDistancePx: number | null;
  totalInstructionRechecks: number;
  transitionTrialMs: number | null;
  settledMeanMs: number | null;
  deltaVsU00Ms: number | null;
  postTriggerMeanMs: number | null;
  preTriggerMeanMs: number | null;
  missPenaltyMs: number | null;
  totalErrors: number;
  reverted: boolean;
  meanSubjective: number | null;
  naturalnessScore: number | null;
  divergenceLabel: string;
}
