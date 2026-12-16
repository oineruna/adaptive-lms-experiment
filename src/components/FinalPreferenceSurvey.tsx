import React, { useEffect, useRef, useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { UI_CATALOG_MAP } from '../data/uiCatalog';
import type {
  FinalPreferenceSurveyResponse,
  PointerSample,
  SurveyAnswerChangeEvent,
  SurveyHoverEvent,
  SurveyTelemetry,
  UiVariantId
} from '../types/experiment';

const REAL_SCREENSHOT_UIS = new Set<UiVariantId>([
  'u00',
  'u02',
  'u15',
  'u26',
  'u27',
  'u30',
  'u32',
  'u33',
  'u34'
]);

interface FinalPreferenceSurveyProps {
  uiOrder: UiVariantId[];
  onSubmit: (response: FinalPreferenceSurveyResponse) => void;
}

/**
 * 被験者にも画面の特徴がすぐ思い出せる簡潔な日本語ラベル
 */
function participantUiMeta(uiId: UiVariantId): { name: string; hint: string } {
  switch (uiId) {
    case 'u00':
      return { name: 'CampusDesk', hint: '左メニュー・2列カード' };
    case 'u01':
      return { name: 'Classroom', hint: '緑ヘッダ・1列リスト' };
    case 'u02':
      return { name: 'TaskBoard', hint: '青ヘッダ・3列ボード' };
    case 'u03':
      return { name: 'Schedule', hint: '白ヘッダ・予定表リスト' };
    case 'u05':
      return { name: '3ペイン', hint: '右に常時詳細' };
    case 'u06':
      return { name: 'テーブル', hint: '1画面・その場保存' };
    case 'u08':
      return { name: '1件集中', hint: 'ページ送り' };
    case 'u15':
      return { name: 'FormSheet', hint: '濃紺×黄・角ばりリスト' };
    case 'u16':
      return { name: 'ColumnView', hint: '3列フォルダ連動' };
    case 'u20':
      return { name: 'StepFlow', hint: '3ステップ誘導' };
    case 'u26':
      return { name: 'GlassView', hint: '透過ガラスカード' };
    case 'u27':
      return { name: 'BlockBoard', hint: '太黒枠・イエロー' };
    case 'u29':
      return { name: 'MonoPad', hint: '無枠・凹凸カード' };
    case 'u30':
      return { name: 'SidePanel', hint: '右引き出し詳細' };
    case 'u32':
      return { name: 'StepFlow', hint: 'グリーン・丸ピル3段階' };
    case 'u33':
      return { name: 'MonoPad', hint: '凹凸・縦ラジオ詳細' };
    case 'u34':
      return { name: 'FoldList', hint: 'オレンジ・行内展開' };
    default:
      return {
        name: UI_CATALOG_MAP[uiId]?.brandTitle ?? uiId.toUpperCase(),
        hint: UI_CATALOG_MAP[uiId]?.shortLabel ?? ''
      };
  }
}

export const FinalPreferenceSurvey: React.FC<FinalPreferenceSurveyProps> = ({
  uiOrder,
  onSubmit
}) => {
  const [favoriteUiId, setFavoriteUiId] = useState<UiVariantId | null>(null);
  const [fastestUiId, setFastestUiId] = useState<UiVariantId | null>(null);
  const [easiestUiId, setEasiestUiId] = useState<UiVariantId | null>(null);
  const [hardestUiId, setHardestUiId] = useState<UiVariantId | null>(null);
  const [preferredLayoutStyle, setPreferredLayoutStyle] = useState<
    FinalPreferenceSurveyResponse['preferredLayoutStyle'] | null
  >(null);
  const [preferredDensityStyle, setPreferredDensityStyle] = useState<
    FinalPreferenceSurveyResponse['preferredDensityStyle'] | null
  >(null);
  const [portalUsageFrequency, setPortalUsageFrequency] = useState<
    FinalPreferenceSurveyResponse['portalUsageFrequency'] | null
  >(null);
  const [ageGroup, setAgeGroup] = useState<
    FinalPreferenceSurveyResponse['ageGroup'] | null
  >(null);
  const [gender, setGender] = useState<
    FinalPreferenceSurveyResponse['gender'] | null
  >(null);
  const [handedness, setHandedness] = useState<
    FinalPreferenceSurveyResponse['handedness'] | null
  >(null);
  const [pointingDevice, setPointingDevice] = useState<
    FinalPreferenceSurveyResponse['pointingDevice'] | null
  >(null);
  const [reasonNote, setReasonNote] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [hoveredUiId, setHoveredUiId] = useState<UiVariantId | null>(null);
  const [zoomedPreview, setZoomedPreview] = useState<{ uiId: UiVariantId; index: number } | null>(
    null
  );

  // 最終アンケート中の迷い・比較探索を捉えるマウス＆回答変更テレメトリ
  const openedAtRef = useRef<number>(performance.now());
  const telemetryRef = useRef({
    mouseDistancePx: 0,
    mouseDirectionChanges: 0,
    hesitationPauseCount: 0,
    maxPauseMs: 0,
    clickCount: 0,
    answerChangeCount: 0,
    answerChangeTrace: [] as SurveyAnswerChangeEvent[],
    zoomCount: 0,
    zoomedUiIds: [] as UiVariantId[],
    hoveredUiCount: 0,
    hoveredUiSet: new Set<UiVariantId>(),
    hoverTrace: [] as SurveyHoverEvent[],
    pointerTrajectory: [] as PointerSample[],
    lastX: null as number | null,
    lastY: null as number | null,
    lastVx: 0,
    lastVy: 0,
    lastMoveAtMs: performance.now(),
    lastSampleAtMs: 0
  });

  useEffect(() => {
    const startMs = openedAtRef.current;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const t = telemetryRef.current;
      const gap = now - t.lastMoveAtMs;
      if (gap >= 1200) {
        t.hesitationPauseCount += 1;
        if (gap > t.maxPauseMs) t.maxPauseMs = Math.round(gap);
      }
      if (t.lastX !== null && t.lastY !== null) {
        const dx = e.clientX - t.lastX;
        const dy = e.clientY - t.lastY;
        const dist = Math.hypot(dx, dy);
        if (dist >= 2) {
          t.mouseDistancePx += dist;
          t.lastMoveAtMs = now;
          if (dist >= 6) {
            if (t.lastVx !== 0 || t.lastVy !== 0) {
              if (dx * t.lastVx + dy * t.lastVy < 0) t.mouseDirectionChanges += 1;
            }
            t.lastVx = dx;
            t.lastVy = dy;
          }
        }
      }
      t.lastX = e.clientX;
      t.lastY = e.clientY;
      if (t.pointerTrajectory.length < 1500 && now - t.lastSampleAtMs >= 100) {
        t.lastSampleAtMs = now;
        t.pointerTrajectory.push([
          Math.max(0, Math.round(now - startMs)),
          Math.round(e.clientX),
          Math.round(e.clientY)
        ]);
      }
    };
    const onDown = () => {
      telemetryRef.current.clickCount += 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, true);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown, true);
    };
  }, []);

  useEffect(() => {
    if (!zoomedPreview) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setZoomedPreview(null);
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedPreview]);

  const recordAnswerChange = (
    question: string,
    from: string | null | undefined,
    to: string
  ) => {
    const normalizedFrom = from ?? null;
    if (normalizedFrom === to) return;
    const t = telemetryRef.current;
    if (normalizedFrom !== null) t.answerChangeCount += 1;
    if (t.answerChangeTrace.length < 160) {
      t.answerChangeTrace.push({
        tMs: Math.max(0, Math.round(performance.now() - openedAtRef.current)),
        question,
        from: normalizedFrom,
        to
      });
    }
  };

  const recordUiHover = (uiId: UiVariantId, source: 'choice' | 'gallery') => {
    const t = telemetryRef.current;
    t.hoveredUiCount += 1;
    t.hoveredUiSet.add(uiId);
    if (t.hoverTrace.length < 240) {
      t.hoverTrace.push({
        tMs: Math.max(0, Math.round(performance.now() - openedAtRef.current)),
        uiId,
        source
      });
    }
  };

  const openZoomPreview = (uiId: UiVariantId, index: number) => {
    const t = telemetryRef.current;
    t.zoomCount += 1;
    if (t.zoomedUiIds.length < 60) t.zoomedUiIds.push(uiId);
    setZoomedPreview({ uiId, index });
  };

  const allAnswered = Boolean(
    favoriteUiId &&
      fastestUiId &&
      easiestUiId &&
      hardestUiId &&
      preferredLayoutStyle &&
      preferredDensityStyle &&
      portalUsageFrequency &&
      ageGroup &&
      gender &&
      handedness &&
      pointingDevice
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !favoriteUiId ||
      !fastestUiId ||
      !easiestUiId ||
      !hardestUiId ||
      !preferredLayoutStyle ||
      !preferredDensityStyle ||
      !portalUsageFrequency ||
      !ageGroup ||
      !gender ||
      !handedness ||
      !pointingDevice ||
      submitted
    ) {
      return;
    }
    setSubmitted(true);
    const durationMs = Math.max(0, Math.round(performance.now() - openedAtRef.current));
    const tel = telemetryRef.current;
    const surveyTelemetry: SurveyTelemetry = {
      durationMs,
      mouseDistancePx: Math.round(tel.mouseDistancePx),
      mouseDirectionChanges: tel.mouseDirectionChanges,
      hesitationPauseCount: tel.hesitationPauseCount,
      maxPauseMs: tel.maxPauseMs,
      clickCount: tel.clickCount,
      answerChangeCount: tel.answerChangeCount,
      answerChangeTrace: tel.answerChangeTrace,
      zoomCount: tel.zoomCount,
      zoomedUiIds: tel.zoomedUiIds,
      hoveredUiCount: tel.hoveredUiCount,
      uniqueUisHovered: tel.hoveredUiSet.size,
      hoverTrace: tel.hoverTrace,
      pointerTrajectory: tel.pointerTrajectory
    };

    onSubmit({
      favoriteUiId,
      fastestUiId,
      easiestUiId,
      hardestUiId,
      preferredLayoutStyle,
      preferredDensityStyle,
      portalUsageFrequency,
      ageGroup,
      gender,
      handedness,
      pointingDevice,
      reasonNote: reasonNote.trim(),
      finalSurveyDurationMs: durationMs,
      surveyTelemetry,
      submittedAtIso: new Date().toISOString()
    });
  };

  const renderCompactPickerCard = (
    stepNum: string,
    title: string,
    extraNote: string | null,
    selected: UiVariantId | null,
    onSelect: (id: UiVariantId) => void
  ) => (
    <fieldset className="rounded-[20px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center rounded-md bg-[#1d4ed8] px-2.5 py-0.5 text-sm font-semibold text-white tabular-nums">
            {stepNum}
          </span>
          <h2 className="text-base font-semibold text-zinc-950">{title}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-0.5 text-sm font-semibold text-[#1d4ed8] whitespace-nowrap">
            1つだけ選択（必須）
          </span>
          {extraNote && (
            <span className="text-sm text-zinc-500 whitespace-nowrap">{extraNote}</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label={title}>
        {uiOrder.map((uiId, idx) => {
          const isSelected = selected === uiId;
          const meta = participantUiMeta(uiId);
          return (
            <button
              key={uiId}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onMouseEnter={() => {
                setHoveredUiId(uiId);
                recordUiHover(uiId, 'choice');
              }}
              onMouseLeave={() => setHoveredUiId(prev => (prev === uiId ? null : prev))}
              onFocus={() => setHoveredUiId(uiId)}
              onBlur={() => setHoveredUiId(prev => (prev === uiId ? null : prev))}
              onClick={() => {
                recordAnswerChange(stepNum, selected, uiId);
                onSelect(uiId);
              }}
              className={`ui-control flex flex-col items-start rounded-xl px-3.5 py-2.5 text-left cursor-pointer focus:outline-none ${
                isSelected
                  ? 'bg-blue-50/80 text-[#1e3a8a] ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                  : 'bg-[#f4f4f5] text-zinc-900 hover:bg-[#e8e8ec]'
              }`}
            >
              <div className="flex w-full items-baseline justify-between gap-1.5">
                <span
                  className={`text-sm font-semibold tabular-nums whitespace-nowrap ${
                    isSelected ? 'text-[#1e3a8a]' : 'text-zinc-950'
                  }`}
                >
                  画面 {idx + 1}
                </span>
                <span
                  className={`text-sm font-medium truncate ${
                    isSelected ? 'text-[#1d4ed8]' : 'text-zinc-600'
                  }`}
                >
                  {meta.name}
                </span>
              </div>
              <span
                className={`mt-0.5 text-sm truncate w-full ${
                  isSelected ? 'text-[#1e3a8a]/80' : 'text-zinc-500'
                }`}
              >
                {meta.hint}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  return (
    <div className="min-h-screen bg-[#f3f3f4] px-5 py-6 text-zinc-900">
      <form
        onSubmit={handleSubmit}
        className="animate-stage-enter mx-auto max-w-[1620px] grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_580px] xl:grid-cols-[minmax(0,1fr)_700px] 2xl:grid-cols-[minmax(0,1fr)_780px] items-start"
      >
        {/* 左カラム：回答フォーム（スクロール） */}
        <div className="space-y-6 min-w-0">
          <header className="rounded-[20px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-2">
            <div className="text-sm font-medium text-zinc-500">
              最終比較アンケート（全 {uiOrder.length} 画面の振り返り）
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
              体験した画面の中で，好みや使いやすさを教えてください
            </h1>
            <p className="text-sm leading-[1.65] text-zinc-600">
              すべての操作課題お疲れさまでした．右側の画面一覧を見比べながら回答してください（一覧の画像をクリックするとさらに大きく表示できます）．
            </p>
          </header>

          {renderCompactPickerCard(
            'Q1',
            '一番好き・また使いたいと思った画面はどれですか？',
            null,
            favoriteUiId,
            setFavoriteUiId
          )}

          {renderCompactPickerCard(
            'Q2',
            '一番速く作業が終わったと感じた画面はどれですか？',
            '※Q1と同じでも可',
            fastestUiId,
            setFastestUiId
          )}

          {renderCompactPickerCard(
            'Q3',
            '一番操作しやすい・見つけやすいと感じた画面はどれですか？',
            '※Q1・Q2と同じでも可',
            easiestUiId,
            setEasiestUiId
          )}

          {renderCompactPickerCard(
            'Q4',
            '一番使いにくい・苦手だと感じた画面はどれですか？',
            null,
            hardestUiId,
            setHardestUiId
          )}

          {/* Q5 独立カード */}
          <fieldset className="rounded-[20px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center rounded-md bg-[#1d4ed8] px-2.5 py-0.5 text-sm font-semibold text-white">
                  Q5
                </span>
                <h2 className="text-base font-semibold text-zinc-950">
                  普段よく使うツール・画面の傾向
                </h2>
              </div>
              <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-0.5 text-sm font-semibold text-[#1d4ed8] whitespace-nowrap">
                各項目 1つ選択（必須）
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <span className="block text-sm font-medium text-zinc-700">
                  1) 普段よく使う一覧表示の好み
                </span>
                <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="普段よく使う一覧表示の好み">
                  {(
                    [
                      { v: 'list-table', label: 'リスト・表形式' },
                      { v: 'card-board', label: 'カード・ボード' },
                      { v: 'no-preference', label: 'こだわらない' }
                    ] as const
                  ).map(opt => {
                    const active = preferredLayoutStyle === opt.v;
                    return (
                      <button
                        key={opt.v}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          recordAnswerChange('Q5_layout', preferredLayoutStyle, opt.v);
                          setPreferredLayoutStyle(opt.v);
                        }}
                        className={`ui-control rounded-xl px-3 py-2 text-sm whitespace-nowrap cursor-pointer focus:outline-none ${
                          active
                            ? 'bg-blue-50/80 text-[#1e3a8a] font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                            : 'bg-[#f4f4f5] text-zinc-800 font-medium hover:bg-[#e8e8ec]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-zinc-700">
                  2) 画面の情報量・余白の好み
                </span>
                <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="画面の情報量・余白の好み">
                  {(
                    [
                      { v: 'compact', label: '一覧性重視' },
                      { v: 'spacious', label: '余白重視' },
                      { v: 'no-preference', label: 'こだわらない' }
                    ] as const
                  ).map(opt => {
                    const active = preferredDensityStyle === opt.v;
                    return (
                      <button
                        key={opt.v}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          recordAnswerChange('Q5_density', preferredDensityStyle, opt.v);
                          setPreferredDensityStyle(opt.v);
                        }}
                        className={`ui-control rounded-xl px-3 py-2 text-sm whitespace-nowrap cursor-pointer focus:outline-none ${
                          active
                            ? 'bg-blue-50/80 text-[#1e3a8a] font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                            : 'bg-[#f4f4f5] text-zinc-800 font-medium hover:bg-[#e8e8ec]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-zinc-700">
                  3) 大学ポータル・Web ツールの利用頻度
                </span>
                <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="大学ポータル・Webツールの利用頻度">
                  {(
                    [
                      { v: 'daily', label: 'ほぼ毎日' },
                      { v: 'weekly', label: '週に数回' },
                      { v: 'monthly-or-less', label: '月に数回以下' }
                    ] as const
                  ).map(opt => {
                    const active = portalUsageFrequency === opt.v;
                    return (
                      <button
                        key={opt.v}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          recordAnswerChange('Q5_frequency', portalUsageFrequency, opt.v);
                          setPortalUsageFrequency(opt.v);
                        }}
                        className={`ui-control rounded-xl px-3 py-2 text-sm whitespace-nowrap cursor-pointer focus:outline-none ${
                          active
                            ? 'bg-blue-50/80 text-[#1e3a8a] font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                            : 'bg-[#f4f4f5] text-zinc-800 font-medium hover:bg-[#e8e8ec]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </fieldset>

          {/* Q6 独立カード */}
          <fieldset className="rounded-[20px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center rounded-md bg-[#1d4ed8] px-2.5 py-0.5 text-sm font-semibold text-white">
                  Q6
                </span>
                <h2 className="text-base font-semibold text-zinc-950">
                  参加者基本情報（統計集計用・匿名）
                </h2>
              </div>
              <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-0.5 text-sm font-semibold text-[#1d4ed8] whitespace-nowrap">
                各項目 1つ選択（必須・回答しない可）
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <span className="block text-sm font-medium text-zinc-700">1) 年代</span>
                <div className="grid grid-cols-5 gap-2.5" role="radiogroup" aria-label="年代">
                  {(
                    [
                      { v: 'under-20', label: '20歳未満' },
                      { v: '20-24', label: '20〜24歳' },
                      { v: '25-29', label: '25〜29歳' },
                      { v: '30-plus', label: '30歳以上' },
                      { v: 'no-answer', label: '回答しない' }
                    ] as const
                  ).map(opt => {
                    const active = ageGroup === opt.v;
                    return (
                      <button
                        key={opt.v}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          recordAnswerChange('Q6_age', ageGroup, opt.v);
                          setAgeGroup(opt.v);
                        }}
                        className={`ui-control rounded-xl px-2 py-2 text-sm whitespace-nowrap cursor-pointer focus:outline-none ${
                          active
                            ? 'bg-blue-50/80 text-[#1e3a8a] font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                            : 'bg-[#f4f4f5] text-zinc-800 font-medium hover:bg-[#e8e8ec]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-zinc-700">2) 性別</span>
                <div className="grid grid-cols-4 gap-3" role="radiogroup" aria-label="性別">
                  {(
                    [
                      { v: 'male', label: '男性' },
                      { v: 'female', label: '女性' },
                      { v: 'other', label: 'その他' },
                      { v: 'no-answer', label: '回答しない' }
                    ] as const
                  ).map(opt => {
                    const active = gender === opt.v;
                    return (
                      <button
                        key={opt.v}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          recordAnswerChange('Q6_gender', gender, opt.v);
                          setGender(opt.v);
                        }}
                        className={`ui-control rounded-xl px-2 py-2 text-sm whitespace-nowrap cursor-pointer focus:outline-none ${
                          active
                            ? 'bg-blue-50/80 text-[#1e3a8a] font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                            : 'bg-[#f4f4f5] text-zinc-800 font-medium hover:bg-[#e8e8ec]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <span className="block text-sm font-medium text-zinc-700">3) 利き手</span>
                  <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="利き手">
                    {(
                      [
                        { v: 'right', label: '右利き' },
                        { v: 'left', label: '左利き' },
                        { v: 'both', label: '両利き' }
                      ] as const
                    ).map(opt => {
                      const active = handedness === opt.v;
                      return (
                        <button
                          key={opt.v}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => {
                            recordAnswerChange('Q6_handedness', handedness, opt.v);
                            setHandedness(opt.v);
                          }}
                          className={`ui-control rounded-xl px-2.5 py-2 text-sm whitespace-nowrap cursor-pointer focus:outline-none ${
                            active
                              ? 'bg-blue-50/80 text-[#1e3a8a] font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                              : 'bg-[#f4f4f5] text-zinc-800 font-medium hover:bg-[#e8e8ec]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-sm font-medium text-zinc-700">4) 使用した機器</span>
                  <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="使用した機器">
                    {(
                      [
                        { v: 'mouse', label: 'マウス' },
                        { v: 'trackpad', label: 'パッド' },
                        { v: 'other', label: 'その他' }
                      ] as const
                    ).map(opt => {
                      const active = pointingDevice === opt.v;
                      return (
                        <button
                          key={opt.v}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => {
                            recordAnswerChange('Q6_device', pointingDevice, opt.v);
                            setPointingDevice(opt.v);
                          }}
                          className={`ui-control rounded-xl px-2.5 py-2 text-sm whitespace-nowrap cursor-pointer focus:outline-none ${
                            active
                              ? 'bg-blue-50/80 text-[#1e3a8a] font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                              : 'bg-[#f4f4f5] text-zinc-800 font-medium hover:bg-[#e8e8ec]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </fieldset>

          {/* Q7 独立カード */}
          <section className="rounded-[20px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center rounded-md bg-[#1d4ed8] px-2.5 py-0.5 text-sm font-semibold text-white">
                  Q7
                </span>
                <label htmlFor="final-pref-reason" className="text-base font-semibold text-zinc-950">
                  選んだ理由や，画面の違いで印象に残った点
                </label>
              </div>
              <span className="inline-flex items-center rounded-lg bg-[#f4f4f5] px-2.5 py-0.5 text-sm font-semibold text-zinc-600 whitespace-nowrap">
                自由記述（任意）
              </span>
            </div>
            <textarea
              id="final-pref-reason"
              rows={3}
              value={reasonNote}
              onChange={e => setReasonNote(e.target.value)}
              placeholder="例：右から詳細が開く画面は一覧を見失わずに安心感があった，など"
              className="w-full rounded-xl bg-[#f4f4f5] px-4 py-3 text-sm leading-[1.6] text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8] focus:ring-offset-2 focus:ring-offset-white"
            />
          </section>

          {/* 送信フッターカード */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-white px-6 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04]">
            <span className="text-sm text-zinc-600">
              {allAnswered
                ? '必須項目がすべて選択されました．送信して実験を完了できます．'
                : 'Q1〜Q6 の必須項目をすべて選ぶと送信ボタンが有効になります．'}
            </span>
            <button
              type="submit"
              disabled={!allAnswered || submitted}
              className="ui-control rounded-xl bg-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              {submitted ? '送信中...' : '回答を送信して実験を完了する'}
            </button>
          </div>
        </div>

        {/* 右カラム：大きめ常時固定の 9 UI リファレンス一覧 */}
        <aside
          aria-label="体験した画面の一覧"
          className="order-first lg:order-last lg:sticky lg:top-5 rounded-[20px] bg-white p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h2 className="text-base font-semibold text-zinc-950">
              体験した {uiOrder.length} 画面の一覧
            </h2>
            <span className="inline-flex items-center gap-1 text-sm text-zinc-500 whitespace-nowrap">
              <ZoomIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>クリックで拡大</span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {uiOrder.map((uiId, idx) => {
              const hasScreenshot = REAL_SCREENSHOT_UIS.has(uiId);
              const meta = participantUiMeta(uiId);
              const isHighlighted = hoveredUiId === uiId;
              return (
                <button
                  key={uiId}
                  type="button"
                  aria-label={`画面 ${idx + 1} ${meta.name} を拡大表示`}
                  onMouseEnter={() => {
                    setHoveredUiId(uiId);
                    recordUiHover(uiId, 'gallery');
                  }}
                  onMouseLeave={() => setHoveredUiId(prev => (prev === uiId ? null : prev))}
                  onClick={() => hasScreenshot && openZoomPreview(uiId, idx)}
                  className={`ui-control flex flex-col gap-1.5 rounded-xl p-2 text-left cursor-pointer focus:outline-none ${
                    isHighlighted
                      ? 'bg-blue-50/80 ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                      : 'bg-[#f4f4f5] hover:bg-[#e8e8ec]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 px-0.5">
                    <span
                      className={`text-sm font-semibold tabular-nums whitespace-nowrap ${
                        isHighlighted ? 'text-[#1e3a8a]' : 'text-zinc-950'
                      }`}
                    >
                      画面 {idx + 1}
                    </span>
                    <span
                      className={`text-sm truncate ${
                        isHighlighted ? 'text-[#1d4ed8]' : 'text-zinc-500'
                      }`}
                    >
                      {meta.name}
                    </span>
                  </div>
                  {hasScreenshot ? (
                    <div className="aspect-[16/9.5] w-full overflow-hidden rounded-lg bg-white ring-1 ring-black/[0.06]">
                      <img
                        src={`/ui-thumbs/${uiId}.png`}
                        alt={`画面 ${idx + 1} ${meta.name} のプレビュー`}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[16/9.5] w-full items-center justify-center rounded-lg bg-zinc-200/70 text-sm text-zinc-600">
                      {meta.name}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </aside>
      </form>

      {zoomedPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`画面 ${zoomedPreview.index + 1} の拡大プレビュー`}
          onClick={() => {
            setZoomedPreview(null);
            if (document.activeElement instanceof HTMLElement) {
              document.activeElement.blur();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/65 p-4 sm:p-8"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-5xl overflow-hidden rounded-[20px] bg-white shadow-2xl ring-1 ring-black/10"
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="rounded-md bg-[#1d4ed8] px-2.5 py-0.5 text-sm font-semibold text-white tabular-nums">
                  画面 {zoomedPreview.index + 1}
                </span>
                <span className="text-base font-semibold text-zinc-950">
                  {participantUiMeta(zoomedPreview.uiId).name}（
                  {participantUiMeta(zoomedPreview.uiId).hint}）
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
            setZoomedPreview(null);
            if (document.activeElement instanceof HTMLElement) {
              document.activeElement.blur();
            }
          }}
                className="ui-control inline-flex items-center gap-1.5 rounded-xl bg-[#f4f4f5] px-3.5 py-1.5 text-sm font-medium text-zinc-800 hover:bg-zinc-200 whitespace-nowrap cursor-pointer"
              >
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>閉じる</span>
              </button>
            </div>
            <div className="bg-[#f3f3f4] p-4">
              <img
                src={`/ui-thumbs/${zoomedPreview.uiId}.png`}
                alt={`画面 ${zoomedPreview.index + 1} の拡大画像`}
                className="mx-auto max-h-[76vh] w-full rounded-xl bg-white object-contain shadow-xs ring-1 ring-black/[0.06]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
