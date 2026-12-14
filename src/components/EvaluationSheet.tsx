import React, { useRef, useState } from 'react';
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
  const [positiveTags, setPositiveTags] = useState<string[]>([]);
  const [negativeTags, setNegativeTags] = useState<string[]>([]);
  const [triggerNote, setTriggerNote] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const openedAtRef = useRef<number>(performance.now());

  const spec = UI_CATALOG_MAP[uiId];
  const allAnswered =
    EVALUATION_QUESTIONS.every(q => typeof scores[q.key] === 'number') &&
    adoptionDecision !== null;
  const askTriggerNotice = triggerMode === 'history-triggered' && uiId !== 'u00';

  const togglePositiveTag = (tag: string) => {
    setPositiveTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
    setNegativeTags(prev => prev.filter(t => t !== tag));
  };

  const toggleNegativeTag = (tag: string) => {
    setNegativeTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
    setPositiveTags(prev => prev.filter(t => t !== tag));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered || !adoptionDecision || submitted) return;
    setSubmitted(true);
    const combinedImpressionTags = [
      ...positiveTags.map(t => `+${t}`),
      ...negativeTags.map(t => `-${t}`)
    ];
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
          impressionTags: combinedImpressionTags,
          positiveTags,
          negativeTags,
          evaluationDurationMs: Math.max(0, Math.round(performance.now() - openedAtRef.current))
        }
      )
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`画面 ${blockIndex + 1} の評価アンケート`}
      // avoid-ai-design-ignore: K3
      className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-slate-900/28 backdrop-blur-md p-4 overflow-y-auto"
    >
      <form
        onSubmit={handleSubmit}
        className="animate-stage-enter w-full max-w-3xl overflow-hidden rounded-xl border border-slate-300 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.16)]"
      >
        {/* タイトルバー（白地＋1px区切り線） */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="h-4 w-4 text-[#1d4ed8] shrink-0" aria-hidden="true" />
            <h1 className="text-base font-semibold tracking-tight text-slate-950">
              直前の画面（画面 {blockIndex + 1}：{spec.brandTitle}）についての評価
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            {revertedInBlock && (
              <span className="font-medium text-[#1e40af] whitespace-nowrap text-sm">
                標準表示へ戻し済み
              </span>
            )}
            <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-sm font-semibold text-[#1d4ed8] whitespace-nowrap">
              Q1〜Q5：各1つ選択（必須）
            </span>
            <span className="font-semibold text-slate-700 whitespace-nowrap text-sm tabular-nums">
              {blockIndex + 1} / {totalBlocks}
            </span>
          </div>
        </div>

        {/* アンケート本体（内枠カード全撤去・1px区切り線＋太さ600・行間1.6・8px倍数余白） */}
        <div className="px-6 py-1.5">
          <div className="divide-y divide-slate-200">
            {EVALUATION_QUESTIONS.map((q, idx) => (
              <fieldset key={q.key} className="py-2.5 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold leading-relaxed text-slate-900">
                    Q{idx + 1}. {q.label}
                  </span>
                  <span className="text-sm text-slate-500 whitespace-nowrap">
                    {q.lowAnchor} 〜 {q.highAnchor}
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-label={q.label}
                  className="grid grid-cols-5 gap-2 tabular-nums"
                >
                  {[1, 2, 3, 4, 5].map(val => {
                    const active = scores[q.key] === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        role="radio"
                        disabled={submitted}
                        aria-checked={active}
                        onClick={() => setScores(prev => ({ ...prev, [q.key]: val }))}
                        className={`ui-control rounded-md border py-1.5 text-sm font-semibold cursor-pointer disabled:opacity-50 ${
                          active
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            {/* Q5: 適応採択意思（マウス2択・必須） */}
            <fieldset className="py-2.5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold leading-relaxed text-slate-900">
                  {triggerMode === 'history-triggered'
                    ? `Q5. 普段の大学ポータルがこの画面（${spec.brandTitle}）へ自動切替されたらどうしますか？`
                    : `Q5. 普段の大学ポータルがこの画面構成（${spec.brandTitle}）に変更されたらどうしますか？`}
                </div>
                <span className="inline-flex items-center rounded-md border border-blue-300 bg-blue-50 px-2.5 py-0.5 text-sm font-semibold text-[#1d4ed8] whitespace-nowrap">
                  1つ選択（必須）
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="適応採択意思">
                <button
                  type="button"
                  role="radio"
                  disabled={submitted}
                  aria-checked={adoptionDecision === 'keep'}
                  onClick={() => setAdoptionDecision('keep')}
                  className={`ui-control rounded-md border px-4 py-1.5 text-sm font-semibold cursor-pointer ${
                    adoptionDecision === 'keep'
                      ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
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
                  className={`ui-control rounded-md border px-4 py-1.5 text-sm font-semibold cursor-pointer ${
                    adoptionDecision === 'revert'
                      ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
                  }`}
                >
                  従来の標準画面へ戻す
                </button>
              </div>
            </fieldset>

            {/* 印象の要因チップ（極性付き：良かった点 / 気になった点，各項目排他） */}
            <div className="py-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800 whitespace-nowrap">
                    良かった点
                  </span>
                  <span className="inline-flex items-center rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-sm font-semibold text-emerald-900 whitespace-nowrap">
                    複数選択可・任意
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {IMPRESSION_TAG_OPTIONS.map(tag => {
                    const active = positiveTags.includes(tag);
                    return (
                      <button
                        key={`pos-${tag}`}
                        type="button"
                        disabled={submitted}
                        aria-pressed={active}
                        onClick={() => togglePositiveTag(tag)}
                        className={`ui-control rounded-md border px-3 py-1 text-sm font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-[#1d4ed8]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800 whitespace-nowrap">
                    気になった点
                  </span>
                  <span className="inline-flex items-center rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-sm font-semibold text-emerald-900 whitespace-nowrap">
                    複数選択可・任意
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {IMPRESSION_TAG_OPTIONS.map(tag => {
                    const active = negativeTags.includes(tag);
                    return (
                      <button
                        key={`neg-${tag}`}
                        type="button"
                        disabled={submitted}
                        aria-pressed={active}
                        onClick={() => toggleNegativeTag(tag)}
                        className={`ui-control rounded-md border px-3 py-1 text-sm font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-rose-700 bg-rose-700 text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-rose-700'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {askTriggerNotice && (
              <div className="py-3 space-y-2">
                <label className="block text-sm font-semibold text-slate-900">
                  途中の画面切替（試行1から2）の印象（任意）
                </label>
                <div className="flex flex-wrap gap-2">
                  {['自然に受け入れられた', '突然変わり驚いた', '変化にあまり気づかなかった'].map(tag => (
                    <button
                      key={tag}
                      type="button"
                      disabled={submitted}
                      onClick={() => setTriggerNote(tag)}
                      className={`ui-control rounded-md border px-3 py-1 text-sm font-medium whitespace-nowrap cursor-pointer ${
                        triggerNote === tag
                          ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-[#1d4ed8]'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-200 py-3">
            <span className="text-sm text-slate-600">
              {allAnswered ? 'すべて選択済みです．' : 'Q1〜Q5 すべてを選択してください．'}
            </span>
            <button
              type="submit"
              disabled={!allAnswered || submitted}
              className="ui-control inline-flex items-center gap-2 rounded-md bg-[#1d4ed8] px-6 py-2 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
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
