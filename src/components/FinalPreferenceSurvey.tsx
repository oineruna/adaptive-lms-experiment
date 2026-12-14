import React, { useEffect, useState } from 'react';
import { CheckSquare, ClipboardList, X, ZoomIn } from 'lucide-react';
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

const MiniPreviewThumb: React.FC<{ uiId: UiVariantId }> = ({ uiId }) => {
  switch (uiId) {
    case 'u00':
      return (
        <div className="flex h-11 w-full overflow-hidden rounded border border-slate-200 bg-[#f6f6f5]">
          <div className="w-5 bg-slate-900 p-1 space-y-1">
            <div className="h-1.5 rounded-sm bg-[#1d4ed8]" />
            <div className="h-1 rounded-sm bg-slate-500" />
          </div>
          <div className="flex-1 grid grid-cols-2 gap-1 p-1">
            <div className="rounded-sm border border-slate-300 bg-white" />
            <div className="rounded-sm border border-slate-300 bg-white" />
            <div className="rounded-sm border border-slate-300 bg-white" />
            <div className="rounded-sm border border-slate-300 bg-white" />
          </div>
        </div>
      );
    case 'u01':
      return (
        <div className="flex h-11 w-full flex-col overflow-hidden rounded border border-slate-200 bg-white">
          <div className="h-2.5 bg-[#137333]" />
          <div className="flex-1 px-2 py-1 space-y-1">
            <div className="h-1.5 w-full rounded-sm bg-[#e6f4ea]" />
            <div className="h-1.5 w-full rounded-sm bg-slate-100" />
            <div className="h-1.5 w-full rounded-sm bg-slate-100" />
          </div>
        </div>
      );
    case 'u02':
      return (
        <div className="flex h-11 w-full flex-col overflow-hidden rounded border border-slate-200 bg-[#eff3f8]">
          <div className="h-2.5 bg-[#026aa7]" />
          <div className="grid flex-1 grid-cols-3 gap-1 p-1">
            <div className="rounded-sm bg-slate-200 p-0.5"><div className="h-2 bg-white rounded-xs" /></div>
            <div className="rounded-sm bg-slate-200 p-0.5"><div className="h-2 bg-white rounded-xs" /></div>
            <div className="rounded-sm bg-slate-200 p-0.5"><div className="h-2 bg-white rounded-xs" /></div>
          </div>
        </div>
      );
    case 'u03':
      return (
        <div className="flex h-11 w-full flex-col overflow-hidden rounded border border-slate-200 bg-white">
          <div className="h-2.5 border-b border-slate-200 bg-white flex items-center px-1.5 gap-1">
            <div className="h-1.5 w-1.5 rounded-full bg-[#1a73e8]" />
            <div className="h-1 w-8 bg-slate-300" />
          </div>
          <div className="flex-1 px-1.5 py-1 space-y-1">
            <div className="h-1.5 rounded-sm bg-[#e8f0fe]" />
            <div className="h-1.5 rounded-sm bg-[#e8f0fe]" />
          </div>
        </div>
      );
    case 'u05':
      return (
        <div className="flex h-11 w-full overflow-hidden rounded border border-slate-200 bg-white">
          <div className="w-4 bg-[#004578]" />
          <div className="w-7 border-r border-slate-200 bg-[#faf9f8] p-1 space-y-1">
            <div className="h-1.5 bg-[#0f6cbd]/30" />
            <div className="h-1.5 bg-slate-200" />
          </div>
          <div className="flex-1 p-1.5">
            <div className="h-full rounded-sm border border-slate-200 bg-white" />
          </div>
        </div>
      );
    case 'u06':
      return (
        <div className="flex h-11 w-full flex-col overflow-hidden rounded border border-slate-200 bg-[#f0f7f6]">
          <div className="h-2.5 bg-[#134e4a]" />
          <div className="flex-1 p-1 space-y-1">
            <div className="flex gap-1 items-center">
              <div className="h-1.5 flex-1 bg-slate-200" />
              <div className="h-1.5 w-4 rounded-xs bg-[#0f766e]" />
            </div>
            <div className="flex gap-1 items-center">
              <div className="h-1.5 flex-1 bg-slate-200" />
              <div className="h-1.5 w-4 rounded-xs bg-[#0f766e]" />
            </div>
          </div>
        </div>
      );
    case 'u08':
      return (
        <div className="flex h-11 w-full flex-col items-center justify-center rounded border border-slate-200 bg-[#f4fbf6] p-1">
          <div className="h-7 w-3/4 rounded border border-green-700 bg-white p-1 flex flex-col justify-between">
            <div className="h-1.5 w-3/4 bg-slate-300" />
            <div className="h-2 w-1/2 rounded-xs bg-green-600" />
          </div>
        </div>
      );
    case 'u15':
      return (
        <div className="flex h-11 w-full flex-col overflow-hidden rounded border border-slate-300 bg-[#fffdf7]">
          <div className="h-2.5 bg-[#1e293b] border-b-2 border-[#f59e0b]" />
          <div className="flex-1 px-1.5 py-1 space-y-1">
            <div className="h-1.5 bg-amber-100 border border-slate-800" />
            <div className="h-1.5 bg-slate-100 border border-slate-400" />
          </div>
        </div>
      );
    case 'u16':
      return (
        <div className="grid h-11 w-full grid-cols-3 gap-1 overflow-hidden rounded border border-blue-200 bg-white p-1">
          <div className="rounded-xs bg-slate-100 p-0.5"><div className="h-1.5 bg-[#1d4ed8]" /></div>
          <div className="rounded-xs bg-slate-50 p-0.5"><div className="h-1.5 bg-[#1d4ed8]" /></div>
          <div className="rounded-xs border border-slate-200 bg-white" />
        </div>
      );
    case 'u20':
      return (
        <div className="flex h-11 w-full flex-col justify-between overflow-hidden rounded border border-slate-200 bg-[#f2f7f4] p-1">
          <div className="flex gap-1">
            <div className="h-1.5 flex-1 rounded-xs bg-[#14532d]" />
            <div className="h-1.5 flex-1 rounded-xs bg-slate-300" />
            <div className="h-1.5 flex-1 rounded-xs bg-slate-300" />
          </div>
          <div className="grid grid-cols-2 gap-1 flex-1 mt-1">
            <div className="rounded-xs border border-green-300 bg-white" />
            <div className="rounded-xs border border-green-300 bg-white" />
          </div>
        </div>
      );
    case 'u26':
      return (
        <div className="flex h-11 w-full flex-col justify-between rounded border border-sky-200 bg-gradient-to-br from-sky-100 via-teal-50 to-slate-100 p-1">
          <div className="h-2 rounded-xs bg-white/80" />
          <div className="grid grid-cols-2 gap-1 flex-1 mt-1">
            <div className="rounded-xs bg-white/75 border border-white" />
            <div className="rounded-xs bg-white/75 border border-white" />
          </div>
        </div>
      );
    case 'u27':
      return (
        <div className="flex h-11 w-full flex-col overflow-hidden rounded border-2 border-[#111111] bg-[#fdf6e3]">
          <div className="h-2.5 border-b border-[#111111] bg-[#fffbeb] flex items-center px-1 gap-1">
            <div className="h-1.5 w-3 bg-[#facc15] border border-[#111111]" />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1 p-1">
            <div className="border border-[#111111] bg-white" />
            <div className="border border-[#111111] bg-[#facc15]" />
            <div className="border border-[#111111] bg-white" />
          </div>
        </div>
      );
    case 'u29':
      return (
        <div className="flex h-11 w-full flex-col justify-between rounded bg-[#e8edf3] p-1">
          <div className="h-2 rounded bg-[#e8edf3] shadow-[2px_2px_4px_#c5cdd8,-2px_-2px_4px_#ffffff]" />
          <div className="grid grid-cols-2 gap-1 flex-1 mt-1">
            <div className="rounded bg-[#e8edf3] shadow-[2px_2px_4px_#c5cdd8,-2px_-2px_4px_#ffffff]" />
            <div className="rounded bg-[#e8edf3] shadow-[inset_2px_2px_3px_#c5cdd8,inset_-2px_-2px_3px_#ffffff]" />
          </div>
        </div>
      );
    case 'u30':
      return (
        <div className="flex h-11 w-full flex-col overflow-hidden rounded border border-slate-200 bg-[#f4f7f8]">
          <div className="h-2.5 bg-[#0f4c5c]" />
          <div className="flex flex-1">
            <div className="flex-1 p-1 space-y-1">
              <div className="h-1.5 bg-[#e6f2f5]" />
              <div className="h-1.5 bg-white" />
            </div>
            <div className="w-7 border-l border-slate-300 bg-white p-1">
              <div className="h-2 rounded-xs bg-[#0f4c5c]" />
            </div>
          </div>
        </div>
      );
    case 'u32':
      return (
        <div className="flex h-11 w-full flex-col justify-between overflow-hidden rounded border border-[#b7dfc2] bg-[#f4faf6] p-1">
          <div className="flex gap-1">
            <div className="h-1.5 flex-1 rounded-full bg-[#137333]" />
            <div className="h-1.5 flex-1 rounded-full bg-[#e6f4ea]" />
            <div className="h-1.5 flex-1 rounded-full bg-[#eef6f0]" />
          </div>
          <div className="grid grid-cols-2 gap-1 flex-1 mt-1">
            <div className="rounded-md border border-[#b7dfc2] bg-white" />
            <div className="rounded-md border border-[#b7dfc2] bg-white" />
          </div>
        </div>
      );
    case 'u33':
      return (
        <div className="flex h-11 w-full flex-col justify-between rounded bg-[#e8edf3] p-1">
          <div className="h-2 rounded bg-[#e8edf3] shadow-[2px_2px_4px_#c5cdd8,-2px_-2px_4px_#ffffff]" />
          <div className="grid grid-cols-2 gap-1 flex-1 mt-1">
            <div className="rounded bg-[#e8edf3] shadow-[2px_2px_4px_#c5cdd8,-2px_-2px_4px_#ffffff]" />
            <div className="rounded bg-[#dce7f7] shadow-[inset_2px_2px_3px_#b9c7da,inset_-2px_-2px_3px_#ffffff]" />
          </div>
        </div>
      );
    case 'u34':
      return (
        <div className="flex h-11 w-full flex-col overflow-hidden rounded border border-amber-200 bg-[#fdf8f3]">
          <div className="h-2.5 bg-[#131921] border-b border-[#d97706]" />
          <div className="flex-1 p-1 space-y-1">
            <div className="h-1.5 rounded-xs bg-white border border-amber-200" />
            <div className="h-3 rounded-xs border border-[#b45309] bg-[#fffaf2] px-1 flex items-center justify-between">
              <div className="h-1.5 w-8 rounded-xs bg-amber-200" />
              <div className="h-1.5 w-4 rounded-xs bg-[#c2410c]" />
            </div>
          </div>
        </div>
      );
    default:
      return <div className="h-11 w-full rounded border border-slate-200 bg-slate-100" />;
  }
};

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
        ? 'border-2 border-[#1d4ed8] bg-blue-50/75 shadow-[0_0_0_2px_rgba(29,78,216,0.12)]'
        : accentMode === 'amber'
          ? 'border-2 border-[#b45309] bg-amber-50/75 shadow-[0_0_0_2px_rgba(180,83,9,0.12)]'
          : accentMode === 'teal'
            ? 'border-2 border-[#0f766e] bg-teal-50/75 shadow-[0_0_0_2px_rgba(15,118,110,0.12)]'
            : 'border-2 border-rose-600 bg-rose-50/75 shadow-[0_0_0_2px_rgba(225,29,72,0.12)]';
    const badgeStyles =
      accentMode === 'blue'
        ? 'bg-[#1d4ed8] text-white'
        : accentMode === 'amber'
          ? 'bg-[#b45309] text-white'
          : accentMode === 'teal'
            ? 'bg-[#0f766e] text-white'
            : 'bg-rose-600 text-white';

    return (
      <fieldset className="py-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="text-[15px] font-semibold text-slate-950">
            {stepNum}. {title}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md border border-blue-300 bg-blue-50 px-3 py-1 text-sm font-bold text-[#1d4ed8] whitespace-nowrap">
              {ruleBadge}
            </span>
            {extraNote && (
              <span className="text-sm font-medium text-slate-600 whitespace-nowrap">
                {extraNote}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {uiOrder.map((uiId, idx) => {
            const isSelected = selected === uiId;
            const hasScreenshot = REAL_SCREENSHOT_UIS.has(uiId);
            return (
              <div key={uiId} className="relative group">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelect(uiId)}
                  className={`ui-control flex w-full flex-col gap-2.5 rounded-xl border p-3 text-left cursor-pointer ${
                    isSelected
                      ? activeStyles
                      : 'border-slate-200 bg-white hover:border-slate-400 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pr-14">
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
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
                    <div className="aspect-[16/9.5] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      <img
                        src={`/ui-thumbs/${uiId}.png`}
                        alt={`画面 ${idx + 1} ${participantFriendlyCaption(uiId)} の実画面プレビュー`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <MiniPreviewThumb uiId={uiId} />
                  )}

                  <div className="text-sm font-semibold text-slate-800 leading-snug">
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
                    className="ui-control absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white/95 px-2 py-1 text-sm font-semibold text-slate-700 shadow-xs hover:border-[#1d4ed8] hover:text-[#1d4ed8] whitespace-nowrap cursor-pointer"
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
    <div className="min-h-screen bg-[#f5f6f8] px-6 py-6 text-slate-900">
      <form
        onSubmit={handleSubmit}
        className="animate-stage-enter mx-auto max-w-5xl rounded-xl border border-slate-300 bg-white p-6 shadow-xs"
      >
        <div className="space-y-1.5 border-b border-slate-200 pb-4">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-[#1d4ed8]">
            <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>最終比較アンケート（全 {uiOrder.length} 画面の振り返り）</span>
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-950">
            体験した画面の中で，好みや使いやすさを教えてください
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            すべての操作課題お疲れさまでした．最後に，体験された {uiOrder.length} 種類の画面比較と普段のツール傾向（必須）および感想（任意）にお答えください．送信すると自動的に結果が記録されます．
          </p>
        </div>

        <div className="divide-y divide-slate-200">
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

          <fieldset className="py-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="text-[15px] font-semibold text-slate-950">
                Q5. 普段よく使うツール・画面の傾向について教えてください
              </div>
              <span className="inline-flex items-center rounded-md border border-blue-300 bg-blue-50 px-3 py-1 text-sm font-bold text-[#1d4ed8] whitespace-nowrap">
                各項目 1つ選択（必須）
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-medium text-slate-800">
                  1) 普段よく使う一覧表示の好み
                </span>
                <div className="grid grid-cols-3 gap-2 sm:w-[420px]" role="radiogroup" aria-label="普段よく使う一覧表示の好み">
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
                        className={`ui-control rounded-md border px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-medium text-slate-800">
                  2) 画面の情報量・余白の好み
                </span>
                <div className="grid grid-cols-3 gap-2 sm:w-[420px]" role="radiogroup" aria-label="画面の情報量・余白の好み">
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
                        className={`ui-control rounded-md border px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-medium text-slate-800">
                  3) 大学ポータル・Web ツールの利用頻度
                </span>
                <div className="grid grid-cols-3 gap-2 sm:w-[420px]" role="radiogroup" aria-label="大学ポータル・Webツールの利用頻度">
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
                        className={`ui-control rounded-md border px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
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

          <fieldset className="py-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="text-[15px] font-semibold text-slate-950">
                Q6. 参加者基本情報（統計集計用・匿名）
              </div>
              <span className="inline-flex items-center rounded-md border border-blue-300 bg-blue-50 px-3 py-1 text-sm font-bold text-[#1d4ed8] whitespace-nowrap">
                各項目 1つ選択（必須・回答しない可）
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-medium text-slate-800">1) 年代</span>
                <div className="grid grid-cols-5 gap-2 sm:w-[480px]" role="radiogroup" aria-label="年代">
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
                        className={`ui-control rounded-md border px-2 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-medium text-slate-800">2) 性別</span>
                <div className="grid grid-cols-4 gap-2 sm:w-[480px]" role="radiogroup" aria-label="性別">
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
                        className={`ui-control rounded-md border px-2 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-medium text-slate-800">3) 利き手</span>
                <div className="grid grid-cols-3 gap-2 sm:w-[480px]" role="radiogroup" aria-label="利き手">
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
                        className={`ui-control rounded-md border px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-medium text-slate-800">4) 今回の実験で使用した機器</span>
                <div className="grid grid-cols-3 gap-2 sm:w-[480px]" role="radiogroup" aria-label="使用した機器">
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
                        className={`ui-control rounded-md border px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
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

          <div className="py-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="final-pref-reason" className="block text-[15px] font-semibold text-slate-950">
                Q7. 選んだ理由や，画面の違いで印象に残った点
              </label>
              <span className="inline-flex items-center rounded-md border border-slate-300 bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700 whitespace-nowrap">
                自由記述（任意）
              </span>
            </div>
            <textarea
              id="final-pref-reason"
              rows={3}
              value={reasonNote}
              onChange={e => setReasonNote(e.target.value)}
              placeholder="例：右から詳細が開く画面は一覧を見失わずに安心感があった，など"
              className="w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-sm leading-relaxed text-slate-900 focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
          <span className="text-sm text-slate-600">
            {allAnswered
              ? '必須項目がすべて選択されました．送信して実験を完了できます．'
              : 'Q1〜Q6 の必須項目をすべて選ぶと送信ボタンが有効になります．'}
          </span>
          <button
            type="submit"
            disabled={!allAnswered || submitted}
            className="ui-control rounded-md bg-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 sm:p-8"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="rounded-md bg-slate-900 px-2.5 py-0.5 text-sm font-bold text-white tabular-nums">
                  画面 {zoomedPreview.index + 1}
                </span>
                <span className="text-base font-semibold text-slate-950">
                  {participantFriendlyCaption(zoomedPreview.uiId)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setZoomedPreview(null)}
                className="ui-control inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              >
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>閉じる</span>
              </button>
            </div>
            <div className="bg-slate-100 p-4">
              <img
                src={`/ui-thumbs/${zoomedPreview.uiId}.png`}
                alt={`画面 ${zoomedPreview.index + 1} ${participantFriendlyCaption(zoomedPreview.uiId)} の拡大画像`}
                className="mx-auto max-h-[76vh] w-full rounded-lg border border-slate-300 bg-white object-contain shadow-xs"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
