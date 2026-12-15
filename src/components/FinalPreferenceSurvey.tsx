import React, { useEffect, useState } from 'react';
import { CheckSquare, X, ZoomIn } from 'lucide-react';
import { UI_CATALOG_MAP } from '../data/uiCatalog';
import type { FinalPreferenceSurveyResponse, UiVariantId } from '../types/experiment';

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
 * 被験者にも画面の特徴がすぐ思い出せる平易な日本語ラベル（内部IDや技術用語は出さない）
 */
function participantFriendlyCaption(uiId: UiVariantId): string {
  switch (uiId) {
    case 'u00':
      return 'CampusDesk（左メニュー・2列カード）';
    case 'u01':
      return '緑ヘッダ・1列リスト';
    case 'u02':
      return 'TaskBoard（青ヘッダ・3列ボード）';
    case 'u03':
      return '白ヘッダ・予定表リスト';
    case 'u05':
      return '3ペイン・右に常時詳細';
    case 'u06':
      return '1画面テーブル・その場保存';
    case 'u08':
      return '1件ずつ集中ページ送り';
    case 'u15':
      return 'FormSheet（濃紺×黄・角ばりリスト）';
    case 'u16':
      return 'ColumnView（3列フォルダ連動）';
    case 'u20':
      return 'StepFlow（3ステップ誘導）';
    case 'u26':
      return 'GlassView（透過ガラスカード）';
    case 'u27':
      return 'BlockBoard（太黒枠・イエローカード）';
    case 'u29':
      return 'MonoPad（無枠・凹凸ソフトカード）';
    case 'u30':
      return 'SidePanel（右引き出し詳細パネル）';
    case 'u32':
      return 'StepFlow（グリーン・丸ピル3段階）';
    case 'u33':
      return 'MonoPad（無枠凹凸・縦ラジオ詳細）';
    case 'u34':
      return 'FoldList（オレンジ・行内展開）';
    default:
      return UI_CATALOG_MAP[uiId]?.brandTitle ?? uiId.toUpperCase();
  }
}

const FallbackThumb: React.FC<{ uiId: UiVariantId }> = ({ uiId }) => (
  <div className="flex aspect-[16/9.5] w-full items-center justify-center rounded-lg bg-zinc-200/70 text-sm font-medium text-zinc-600">
    {UI_CATALOG_MAP[uiId]?.brandTitle ?? uiId.toUpperCase()}
  </div>
);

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
  const [zoomedPreview, setZoomedPreview] = useState<{ uiId: UiVariantId; index: number } | null>(
    null
  );

  useEffect(() => {
    if (!zoomedPreview) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setZoomedPreview(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedPreview]);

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
      submittedAtIso: new Date().toISOString()
    });
  };

  const renderPickerSection = (
    stepNum: string,
    title: string,
    ruleBadge: string,
    extraNote: string | null,
    selected: UiVariantId | null,
    onSelect: (id: UiVariantId) => void,
    accentMode: 'blue' | 'amber' | 'teal' | 'rose'
  ) => {
    const activeStyles =
      accentMode === 'blue'
        ? 'bg-blue-50/80 ring-2 ring-[#1d4ed8]'
        : accentMode === 'amber'
          ? 'bg-amber-50/80 ring-2 ring-[#b45309]'
          : accentMode === 'teal'
            ? 'bg-teal-50/80 ring-2 ring-[#0f766e]'
            : 'bg-rose-50/80 ring-2 ring-rose-600';
    const badgeStyles =
      accentMode === 'blue'
        ? 'bg-[#1d4ed8] text-white'
        : accentMode === 'amber'
          ? 'bg-[#b45309] text-white'
          : accentMode === 'teal'
            ? 'bg-[#0f766e] text-white'
            : 'bg-rose-600 text-white';

    return (
      <fieldset className="rounded-2xl bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-md bg-zinc-900 px-2.5 py-0.5 text-sm font-semibold text-white tabular-nums">
              {stepNum}
            </span>
            <h2 className="text-base font-semibold text-zinc-950">{title}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-blue-50 px-3 py-1 text-sm font-semibold text-[#1d4ed8] whitespace-nowrap">
              {ruleBadge}
            </span>
            {extraNote && (
              <span className="text-sm text-zinc-500 whitespace-nowrap">
                {extraNote}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {uiOrder.map((uiId, idx) => {
            const isSelected = selected === uiId;
            const hasScreenshot = REAL_SCREENSHOT_UIS.has(uiId);
            return (
              <div key={uiId} className="relative">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelect(uiId)}
                  className={`ui-control flex w-full flex-col gap-2.5 rounded-xl p-3 text-left cursor-pointer ${
                    isSelected
                      ? activeStyles
                      : 'bg-[#f4f4f5] hover:bg-[#ebebee]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pr-14">
                    <span className="text-sm font-semibold text-zinc-900 tabular-nums">
                      画面 {idx + 1}
                    </span>
                    {isSelected && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${badgeStyles}`}
                      >
                        <CheckSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>選択中</span>
                      </span>
                    )}
                  </div>

                  {hasScreenshot ? (
                    <div className="aspect-[16/9.5] w-full overflow-hidden rounded-lg bg-white ring-1 ring-black/[0.06]">
                      <img
                        src={`/ui-thumbs/${uiId}.png`}
                        alt={`画面 ${idx + 1} ${participantFriendlyCaption(uiId)} の実画面プレビュー`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <FallbackThumb uiId={uiId} />
                  )}

                  <div className="text-sm font-medium text-zinc-800 leading-snug">
                    {participantFriendlyCaption(uiId)}
                  </div>
                </button>

                {hasScreenshot && (
                  <button
                    type="button"
                    aria-label={`画面 ${idx + 1} を拡大表示`}
                    onClick={e => {
                      e.stopPropagation();
                      setZoomedPreview({ uiId, index: idx });
                    }}
                    className="ui-control absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-sm font-medium text-zinc-600 shadow-xs hover:bg-white hover:text-zinc-950 whitespace-nowrap cursor-pointer"
                  >
                    <ZoomIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>拡大</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </fieldset>
    );
  };

  return (
    <div className="min-h-screen bg-[#f3f3f4] px-6 py-8 text-zinc-900">
      <form
        onSubmit={handleSubmit}
        className="animate-stage-enter mx-auto max-w-5xl space-y-6"
      >
        {/* イントロヘッダカード */}
        <header className="rounded-2xl bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-2">
          <div className="text-sm font-medium text-zinc-500">
            最終比較アンケート（全 {uiOrder.length} 画面の振り返り）
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
            体験した画面の中で，好みや使いやすさを教えてください
          </h1>
          <p className="text-sm leading-[1.65] text-zinc-600">
            すべての操作課題お疲れさまでした．最後に，体験された {uiOrder.length} 種類の画面比較と普段のツール傾向（必須）および感想（任意）にお答えください．各カードの右上「拡大」から画面を大きく確認できます．
          </p>
        </header>

        {renderPickerSection(
          'Q1',
          '一番好き・また使いたいと思った画面はどれですか？',
          '1つだけ選択（必須）',
          null,
          favoriteUiId,
          setFavoriteUiId,
          'blue'
        )}

        {renderPickerSection(
          'Q2',
          '一番速く作業が終わったと感じた画面はどれですか？',
          '1つだけ選択（必須）',
          '※Q1と同じでも可',
          fastestUiId,
          setFastestUiId,
          'amber'
        )}

        {renderPickerSection(
          'Q3',
          '一番操作しやすい・目的の項目を見つけやすいと感じた画面はどれですか？',
          '1つだけ選択（必須）',
          '※Q1・Q2と同じでも可',
          easiestUiId,
          setEasiestUiId,
          'teal'
        )}

        {renderPickerSection(
          'Q4',
          '一番使いにくい・苦手だと感じた画面はどれですか？',
          '1つだけ選択（必須）',
          null,
          hardestUiId,
          setHardestUiId,
          'rose'
        )}

        {/* Q5 独立カード */}
        <fieldset className="rounded-2xl bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-md bg-zinc-900 px-2.5 py-0.5 text-sm font-semibold text-white">
                Q5
              </span>
              <h2 className="text-base font-semibold text-zinc-950">
                普段よく使うツール・画面の傾向について教えてください
              </h2>
            </div>
            <span className="inline-flex items-center rounded-md bg-blue-50 px-3 py-1 text-sm font-semibold text-[#1d4ed8] whitespace-nowrap">
              各項目 1つ選択（必須）
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-zinc-800">
                1) 普段よく使う一覧表示の好み
              </span>
              <div className="grid grid-cols-3 gap-2 sm:w-[440px]" role="radiogroup" aria-label="普段よく使う一覧表示の好み">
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
                      onClick={() => setPreferredLayoutStyle(opt.v)}
                      className={`ui-control rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#1d4ed8] text-white font-semibold'
                          : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-zinc-800">
                2) 画面の情報量・余白の好み
              </span>
              <div className="grid grid-cols-3 gap-2 sm:w-[440px]" role="radiogroup" aria-label="画面の情報量・余白の好み">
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
                      onClick={() => setPreferredDensityStyle(opt.v)}
                      className={`ui-control rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#1d4ed8] text-white font-semibold'
                          : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-zinc-800">
                3) 大学ポータル・Web ツールの利用頻度
              </span>
              <div className="grid grid-cols-3 gap-2 sm:w-[440px]" role="radiogroup" aria-label="大学ポータル・Webツールの利用頻度">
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
                      onClick={() => setPortalUsageFrequency(opt.v)}
                      className={`ui-control rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#1d4ed8] text-white font-semibold'
                          : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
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
        <fieldset className="rounded-2xl bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-md bg-zinc-900 px-2.5 py-0.5 text-sm font-semibold text-white">
                Q6
              </span>
              <h2 className="text-base font-semibold text-zinc-950">
                参加者基本情報（統計集計用・匿名）
              </h2>
            </div>
            <span className="inline-flex items-center rounded-md bg-blue-50 px-3 py-1 text-sm font-semibold text-[#1d4ed8] whitespace-nowrap">
              各項目 1つ選択（必須・回答しない可）
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-zinc-800">1) 年代</span>
              <div className="grid grid-cols-5 gap-2 sm:w-[490px]" role="radiogroup" aria-label="年代">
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
                      onClick={() => setAgeGroup(opt.v)}
                      className={`ui-control rounded-lg px-2 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#1d4ed8] text-white font-semibold'
                          : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-zinc-800">2) 性別</span>
              <div className="grid grid-cols-4 gap-2 sm:w-[490px]" role="radiogroup" aria-label="性別">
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
                      onClick={() => setGender(opt.v)}
                      className={`ui-control rounded-lg px-2 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#1d4ed8] text-white font-semibold'
                          : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-zinc-800">3) 利き手</span>
              <div className="grid grid-cols-3 gap-2 sm:w-[490px]" role="radiogroup" aria-label="利き手">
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
                      onClick={() => setHandedness(opt.v)}
                      className={`ui-control rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#1d4ed8] text-white font-semibold'
                          : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-zinc-800">4) 今回の実験で使用した機器</span>
              <div className="grid grid-cols-3 gap-2 sm:w-[490px]" role="radiogroup" aria-label="使用した機器">
                {(
                  [
                    { v: 'mouse', label: 'マウス' },
                    { v: 'trackpad', label: 'トラックパッド' },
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
                      onClick={() => setPointingDevice(opt.v)}
                      className={`ui-control rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#1d4ed8] text-white font-semibold'
                          : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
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

        {/* Q7 独立カード */}
        <section className="rounded-2xl bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-md bg-zinc-900 px-2.5 py-0.5 text-sm font-semibold text-white">
                Q7
              </span>
              <label htmlFor="final-pref-reason" className="text-base font-semibold text-zinc-950">
                選んだ理由や，画面の違いで印象に残った点
              </label>
            </div>
            <span className="inline-flex items-center rounded-md bg-[#f4f4f5] px-3 py-1 text-sm font-semibold text-zinc-600 whitespace-nowrap">
              自由記述（任意）
            </span>
          </div>
          <textarea
            id="final-pref-reason"
            rows={3}
            value={reasonNote}
            onChange={e => setReasonNote(e.target.value)}
            placeholder="例：右から詳細が開く画面は一覧を見失わずに安心感があった，など"
            className="w-full rounded-xl bg-[#f4f4f5] px-4 py-3 text-sm leading-[1.6] text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          />
        </section>

        {/* 送信フッターカード */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-6 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04]">
          <span className="text-sm text-zinc-600">
            {allAnswered
              ? '必須項目がすべて選択されました．送信して実験を完了できます．'
              : 'Q1〜Q6 の必須項目をすべて選ぶと送信ボタンが有効になります．'}
          </span>
          <button
            type="submit"
            disabled={!allAnswered || submitted}
            className="ui-control rounded-lg bg-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            {submitted ? '送信中...' : '回答を送信して実験を完了する'}
          </button>
        </div>
      </form>

      {zoomedPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`画面 ${zoomedPreview.index + 1} の拡大プレビュー`}
          onClick={() => setZoomedPreview(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/65 p-4 sm:p-8"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/10"
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="rounded-md bg-zinc-900 px-2.5 py-0.5 text-sm font-semibold text-white tabular-nums">
                  画面 {zoomedPreview.index + 1}
                </span>
                <span className="text-base font-semibold text-zinc-950">
                  {participantFriendlyCaption(zoomedPreview.uiId)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setZoomedPreview(null)}
                className="ui-control inline-flex items-center gap-1.5 rounded-lg bg-[#f4f4f5] px-3.5 py-1.5 text-sm font-medium text-zinc-800 hover:bg-zinc-200 whitespace-nowrap cursor-pointer"
              >
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>閉じる</span>
              </button>
            </div>
            <div className="bg-[#f3f3f4] p-4">
              <img
                src={`/ui-thumbs/${zoomedPreview.uiId}.png`}
                alt={`画面 ${zoomedPreview.index + 1} ${participantFriendlyCaption(zoomedPreview.uiId)} の拡大画像`}
                className="mx-auto max-h-[76vh] w-full rounded-xl bg-white object-contain shadow-xs ring-1 ring-black/[0.06]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
