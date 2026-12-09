import React, { useState } from 'react';
import { ClipboardList, Send } from 'lucide-react';
import { EVALUATION_QUESTIONS, buildEvaluationRecord } from '../core/sessionEngine';
import { UI_CATALOG_MAP } from '../data/uiCatalog';
import type { BlockEvaluation, TriggerMode, UiVariantId } from '../types/experiment';

interface EvaluationSheetProps {
  blockIndex: number;
  totalBlocks: number;
  uiId: UiVariantId;
  triggerMode: TriggerMode;
  revertedInBlock: boolean;
  onSubmit: (evaluation: BlockEvaluation) => void;
}

const IMPRESSION_TAG_OPTIONS = [
  '操作手順・配置',
  '配色・色合い',
  '丸み・質感',
  '文字・見やすさ'
] as const;

export const EvaluationSheet: React.FC<EvaluationSheetProps> = ({
  blockIndex,
  totalBlocks,
  uiId,
  triggerMode,
  revertedInBlock,
  onSubmit
}) => {
  const [scores, setScores] = useState<Record<string, number>>({});
  const [adoptionDecision, setAdoptionDecision] = useState<'keep' | 'revert' | null>(null);
  const [impressionTags, setImpressionTags] = useState<string[]>([]);
  const [triggerNote, setTriggerNote] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const spec = UI_CATALOG_MAP[uiId];
  const allAnswered =
    EVALUATION_QUESTIONS.every(q => typeof scores[q.key] === 'number') &&
    adoptionDecision !== null;
  const askTriggerNotice = triggerMode === 'history-triggered' && uiId !== 'u00';

  const toggleTag = (tag: string) => {
    setImpressionTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered || !adoptionDecision || submitted) return;
    setSubmitted(true);
    onSubmit(
      buildEvaluationRecord(
        blockIndex,
        uiId,
        triggerMode,
        revertedInBlock,
        {
          easeRating: scores.easeRating,
          findabilityRating: scores.findabilityRating,
          preferenceRating: scores.preferenceRating,
          naturalnessRating: scores.naturalnessRating
        },
        '',
        askTriggerNotice ? triggerNote.trim() : undefined,
        {
          adoptionDecision,
          impressionTags
        }
      )
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`画面 ${blockIndex + 1} の評価アンケート`}
      className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-slate-900/28 backdrop-blur-md p-4 overflow-y-auto"
    >
      <form
        onSubmit={handleSubmit}
        className="animate-stage-enter w-full max-w-3xl overflow-hidden rounded-2xl border border-blue-200/90 bg-white shadow-[0_24px_64px_rgba(15,23,42,0.22)] ring-4 ring-[#1d4ed8]/10"
      >
        {/* ウィンドウ型タイトルバー */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-200 bg-[#eef4ff] px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1d4ed8] text-white">
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div className="text-sm font-bold text-[#1e3a8a] tabular-nums">
                画面アンケート（{blockIndex + 1} / {totalBlocks}）
              </div>
              <h1 className="text-lg font-bold tracking-tight text-slate-950">
                直前の画面（画面 {blockIndex + 1}：{spec.brandTitle}）についての評価
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {revertedInBlock && (
              <span className="rounded-md border border-blue-300 bg-white px-2.5 py-1 text-sm font-semibold text-[#1e40af] whitespace-nowrap">
                標準表示へ戻し済み
              </span>
            )}
            <span className="rounded-full bg-[#1d4ed8] px-3 py-0.5 text-sm font-bold text-white tabular-nums whitespace-nowrap">
              {blockIndex + 1} / {totalBlocks}
            </span>
          </div>
        </div>

        {/* アンケート本体 */}
        <div className="px-6 py-4 space-y-3">
          <div className="space-y-2">
            {EVALUATION_QUESTIONS.map((q, idx) => (
              <fieldset
                key={q.key}
                className="rounded-xl border border-slate-200 bg-[#fafbfc] px-4 py-2.5 space-y-2"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-bold text-slate-950">
                    Q{idx + 1}. {q.label}
                  </span>
                  <span className="text-sm text-slate-600 whitespace-nowrap">
                    {q.lowAnchor} 〜 {q.highAnchor}
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-label={q.label}
                  className="grid grid-cols-7 gap-2 tabular-nums"
                >
                  {[1, 2, 3, 4, 5, 6, 7].map(val => {
                    const active = scores[q.key] === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        role="radio"
                        disabled={submitted}
                        aria-checked={active}
                        onClick={() => setScores(prev => ({ ...prev, [q.key]: val }))}
                        className={`ui-control rounded-lg border py-1 text-base font-bold cursor-pointer disabled:opacity-50 ${
                          active
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-slate-900 hover:border-[#1d4ed8]'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          {/* Q5: 適応採択意思（マウス2択・必須） */}
          <fieldset className="rounded-xl border border-blue-200 bg-blue-50/45 px-4 py-2.5 space-y-2">
            <div className="text-sm font-bold text-slate-950">
              Q5. 普段の大学ポータルがこの画面（{spec.brandTitle}）へ自動切替されたらどうしますか？（必須）
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="適応採択意思">
              <button
                type="button"
                role="radio"
                disabled={submitted}
                aria-checked={adoptionDecision === 'keep'}
                onClick={() => setAdoptionDecision('keep')}
                className={`ui-control rounded-lg border px-4 py-2 text-sm font-bold cursor-pointer ${
                  adoptionDecision === 'keep'
                    ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-[#1d4ed8]'
                }`}
              >
                このまま使い続ける
              </button>
              <button
                type="button"
                role="radio"
                disabled={submitted}
                aria-checked={adoptionDecision === 'revert'}
                onClick={() => setAdoptionDecision('revert')}
                className={`ui-control rounded-lg border px-4 py-2 text-sm font-bold cursor-pointer ${
                  adoptionDecision === 'revert'
                    ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-[#1d4ed8]'
                }`}
              >
                別の標準画面へ戻す
              </button>
            </div>
          </fieldset>

          {/* 印象の要因チップ（マウスクリックのみで回答可能・構造 vs 見た目の分離用） */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#fafbfc] px-4 py-2.5">
            <span className="text-sm font-bold text-slate-800 whitespace-nowrap">
              印象に強く影響した点（任意・複数選択可）：
            </span>
            <div className="flex flex-wrap gap-1.5">
              {IMPRESSION_TAG_OPTIONS.map(tag => {
                const active = impressionTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    disabled={submitted}
                    aria-pressed={active}
                    onClick={() => toggleTag(tag)}
                    className={`ui-control rounded-full border px-3 py-1 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {askTriggerNotice && (
            <div className="space-y-1.5 rounded-xl border border-blue-200 bg-blue-50/50 px-4 py-2.5">
              <label className="block text-sm font-bold text-slate-900">
                途中の画面切替（試行1から2）の印象（任意）
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['自然に受け入れられた', '突然変わり驚いた', '変化にあまり気づかなかった'].map(tag => (
                  <button
                    key={tag}
                    type="button"
                    disabled={submitted}
                    onClick={() => setTriggerNote(tag)}
                    className={`ui-control rounded-lg border px-3 py-1 text-sm font-medium whitespace-nowrap cursor-pointer ${
                      triggerNote === tag
                        ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-3">
            <span className="text-sm text-slate-600">
              {allAnswered ? 'すべて選択済みです．' : 'Q1〜Q5 すべてを選択してください．'}
            </span>
            <button
              type="submit"
              disabled={!allAnswered || submitted}
              className="ui-control inline-flex items-center gap-2 rounded-lg bg-[#1d4ed8] px-6 py-2.5 text-base font-bold text-white hover:bg-[#1e40af] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitted
                  ? '送信中...'
                  : blockIndex + 1 >= totalBlocks
                    ? '評価を保存して最終アンケートへ'
                    : '評価を保存して次へ進む'}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
