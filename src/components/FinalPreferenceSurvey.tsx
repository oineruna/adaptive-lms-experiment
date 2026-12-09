import React, { useState } from 'react';
import { Check, ClipboardList } from 'lucide-react';
import { UI_CATALOG_MAP } from '../data/uiCatalog';
import type { FinalPreferenceSurveyResponse, UiVariantId } from '../types/experiment';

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
            <div className="h-1.5 w-full rounded-sm bg-emerald-100" />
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
  const [easiestUiId, setEasiestUiId] = useState<UiVariantId | null>(null);
  const [hardestUiId, setHardestUiId] = useState<UiVariantId | null>(null);
  const [reasonNote, setReasonNote] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const allAnswered = Boolean(favoriteUiId && easiestUiId && hardestUiId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!favoriteUiId || !easiestUiId || !hardestUiId || submitted) return;
    setSubmitted(true);
    onSubmit({
      favoriteUiId,
      easiestUiId,
      hardestUiId,
      reasonNote: reasonNote.trim(),
      submittedAtIso: new Date().toISOString()
    });
  };

  const renderPickerSection = (
    stepNum: string,
    title: string,
    subtitle: string,
    selected: UiVariantId | null,
    onSelect: (id: UiVariantId) => void,
    accentMode: 'blue' | 'teal' | 'rose'
  ) => {
    const activeStyles =
      accentMode === 'blue'
        ? 'border-2 border-[#1d4ed8] bg-blue-50/80 ring-2 ring-blue-200'
        : accentMode === 'teal'
          ? 'border-2 border-[#0f766e] bg-teal-50/80 ring-2 ring-teal-200'
          : 'border-2 border-rose-600 bg-rose-50/80 ring-2 ring-rose-200';
    const badgeStyles =
      accentMode === 'blue'
        ? 'bg-[#1d4ed8] text-white'
        : accentMode === 'teal'
          ? 'bg-[#0f766e] text-white'
          : 'bg-rose-600 text-white';

    return (
      <fieldset className="rounded-xl border border-slate-200 bg-[#fafbfc] p-4 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <legend className="text-base font-bold text-slate-950">
            <span className="mr-2 inline-block rounded bg-slate-900 px-2 py-0.5 text-sm text-white tabular-nums">
              {stepNum}
            </span>
            {title}
          </legend>
          <span className="text-sm text-slate-600">{subtitle}</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {uiOrder.map((uiId, idx) => {
            const isSelected = selected === uiId;
            return (
              <button
                key={uiId}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(uiId)}
                className={`ui-control relative flex flex-col gap-1.5 rounded-xl border p-2.5 text-left cursor-pointer ${
                  isSelected
                    ? activeStyles
                    : 'border-slate-200 bg-white hover:border-slate-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-bold text-slate-900 tabular-nums">
                    画面 {idx + 1}
                  </span>
                  {isSelected && (
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-sm font-bold ${badgeStyles}`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>選択中</span>
                    </span>
                  )}
                </div>
                <MiniPreviewThumb uiId={uiId} />
                <div className="text-sm font-medium text-slate-700 leading-snug">
                  {participantFriendlyCaption(uiId)}
                </div>
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] px-6 py-6 text-slate-900">
      <form
        onSubmit={handleSubmit}
        className="animate-stage-enter mx-auto max-w-5xl rounded-2xl border border-slate-300 bg-white p-7 shadow-sm space-y-6"
      >
        <div className="space-y-2 border-b border-slate-200 pb-4">
          <div className="inline-flex items-center gap-2 rounded-md bg-blue-50 px-3 py-1 text-sm font-bold text-[#1d4ed8]">
            <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>最終比較アンケート（全 {uiOrder.length} 画面の振り返り）</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            体験した画面の中で，好みや使いやすさを教えてください
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            すべての操作課題お疲れさまでした．最後に，体験された {uiOrder.length} 種類の画面を比べて以下の3問（必須）と感想（任意）にお答えください．送信すると自動的に結果が記録されます．
          </p>
        </div>

        {renderPickerSection(
          'Q1',
          '一番好き・また使いたいと思った画面はどれですか？',
          '1つ選択（必須）',
          favoriteUiId,
          setFavoriteUiId,
          'blue'
        )}

        {renderPickerSection(
          'Q2',
          '一番操作しやすい・目的の項目を見つけやすいと感じた画面はどれですか？',
          '1つ選択（必須・Q1と同じでも可）',
          easiestUiId,
          setEasiestUiId,
          'teal'
        )}

        {renderPickerSection(
          'Q3',
          '一番使いにくい・苦手だと感じた画面はどれですか？',
          '1つ選択（必須）',
          hardestUiId,
          setHardestUiId,
          'rose'
        )}

        <div className="space-y-2 rounded-xl border border-slate-200 bg-[#fafbfc] p-4">
          <label htmlFor="final-pref-reason" className="block text-base font-bold text-slate-950">
            <span className="mr-2 inline-block rounded bg-slate-200 px-2 py-0.5 text-sm text-slate-800">
              Q4
            </span>
            選んだ理由や，画面の違いで印象に残った点（任意）
          </label>
          <textarea
            id="final-pref-reason"
            rows={3}
            value={reasonNote}
            onChange={e => setReasonNote(e.target.value)}
            placeholder="例：1画面でそのまま保存できる表が速かった，右から詳細が開く画面は一覧を見失わずに安心感があった，など"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1d4ed8] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
          <span className="text-sm font-medium text-slate-600">
            {allAnswered
              ? '必須の3問が選択されました．送信して実験を完了できます．'
              : 'Q1・Q2・Q3 の画面をそれぞれ1つずつ選ぶと送信ボタンが有効になります．'}
          </span>
          <button
            type="submit"
            disabled={!allAnswered || submitted}
            className="ui-control rounded-xl bg-[#1d4ed8] px-7 py-3 text-base font-bold text-white hover:bg-[#1e40af] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            {submitted ? '送信中...' : '回答を送信して実験を完了する'}
          </button>
        </div>
      </form>
    </div>
  );
};
