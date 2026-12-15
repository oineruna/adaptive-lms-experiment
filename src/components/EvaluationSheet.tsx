import React, { useRef, useState } from 'react';
import { Send } from 'lucide-react';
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
      className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/32 backdrop-blur-md p-4 overflow-y-auto"
    >
      <form
        onSubmit={handleSubmit}
        className="animate-stage-enter w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-[0_16px_44px_rgba(0,0,0,0.18)] ring-1 ring-black/[0.06]"
      >
        {/* タイトルバー（アイコン装飾なし・スッキリした単一面） */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-7 pt-5 pb-3">
          <h1 className="text-base font-semibold tracking-tight text-zinc-950">
            直前の画面（画面 {blockIndex + 1}：{spec.brandTitle}）についての評価
          </h1>
          <div className="flex items-center gap-2.5 text-sm tabular-nums">
            {revertedInBlock && (
              <span className="font-medium text-[#1e40af] whitespace-nowrap">
                標準表示へ戻し済み
              </span>
            )}
            <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-0.5 font-semibold text-[#1d4ed8] whitespace-nowrap">
              Q1〜Q5：各1つ選択（必須）
            </span>
            <span className="font-semibold text-zinc-500 whitespace-nowrap">
              {blockIndex + 1} / {totalBlocks}
            </span>
          </div>
        </div>

        {/* 本体（不要な罫線を削り，余白と面コントラストで整理） */}
        <div className="px-7 py-2 space-y-4">
          <div className="space-y-3">
            {EVALUATION_QUESTIONS.map((q, idx) => (
              <fieldset key={q.key} className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold leading-relaxed text-zinc-900">
                    Q{idx + 1}. {q.label}
                  </span>
                  <span className="text-sm text-zinc-500 whitespace-nowrap">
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
                        className={`ui-control rounded-lg py-1.5 text-sm font-semibold cursor-pointer disabled:opacity-50 ${
                          active
                            ? 'bg-[#1d4ed8] text-white'
                            : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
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
          <fieldset className="border-t border-zinc-100 pt-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold leading-relaxed text-zinc-900">
                {triggerMode === 'history-triggered'
                  ? `Q5. 普段の大学ポータルがこの画面（${spec.brandTitle}）へ自動切替されたらどうしますか？`
                  : `Q5. 普段の大学ポータルがこの画面構成（${spec.brandTitle}）に変更されたらどうしますか？`}
              </div>
              <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-0.5 text-sm font-semibold text-[#1d4ed8] whitespace-nowrap">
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
                className={`ui-control rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer ${
                  adoptionDecision === 'keep'
                    ? 'bg-[#1d4ed8] text-white'
                    : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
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
                className={`ui-control rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer ${
                  adoptionDecision === 'revert'
                    ? 'bg-[#1d4ed8] text-white'
                    : 'bg-[#f4f4f5] text-zinc-800 hover:bg-zinc-200/80'
                }`}
              >
                従来の標準画面へ戻す
              </button>
            </div>
          </fieldset>

          {/* 印象の要因チップ（極性付き：良かった点 / 気になった点，各項目排他） */}
          <div className="rounded-xl bg-[#f4f4f5] px-4 py-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-[200px]">
                <span className="text-sm font-semibold text-zinc-900 whitespace-nowrap">
                  良かった点
                </span>
                <span className="inline-flex items-center rounded-md bg-white px-2 py-0.5 text-sm font-medium text-zinc-600 whitespace-nowrap">
                  複数選択可・任意
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {IMPRESSION_TAG_OPTIONS.map(tag => {
                  const active = positiveTags.includes(tag);
                  return (
                    <button
                      key={`pos-${tag}`}
                      type="button"
                      disabled={submitted}
                      aria-pressed={active}
                      onClick={() => togglePositiveTag(tag)}
                      className={`ui-control rounded-lg px-2.5 py-1 text-sm font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#1d4ed8] text-white'
                          : 'bg-white text-zinc-700 hover:bg-zinc-200/70'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-[200px]">
                <span className="text-sm font-semibold text-zinc-900 whitespace-nowrap">
                  気になった点
                </span>
                <span className="inline-flex items-center rounded-md bg-white px-2 py-0.5 text-sm font-medium text-zinc-600 whitespace-nowrap">
                  複数選択可・任意
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {IMPRESSION_TAG_OPTIONS.map(tag => {
                  const active = negativeTags.includes(tag);
                  return (
                    <button
                      key={`neg-${tag}`}
                      type="button"
                      disabled={submitted}
                      aria-pressed={active}
                      onClick={() => toggleNegativeTag(tag)}
                      className={`ui-control rounded-lg px-2.5 py-1 text-sm font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-rose-700 text-white'
                          : 'bg-white text-zinc-700 hover:bg-zinc-200/70'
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
            <div className="space-y-1.5">
              <label htmlFor="trigger-note" className="block text-sm font-semibold text-zinc-900">
                任意：画面が変わった瞬間，操作の流れが途切れたか教えてください
              </label>
              <input
                id="trigger-note"
                type="text"
                value={triggerNote}
                onChange={e => setTriggerNote(e.target.value)}
                placeholder="例：気づいたがすぐ慣れた / 項目を探し直した など"
                className="w-full rounded-lg bg-[#f4f4f5] px-3.5 py-2 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
              />
            </div>
          )}
        </div>

        {/* フッター送信バー */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-7 pt-3 pb-5">
          <span className="text-sm text-zinc-500">
            {allAnswered
              ? '必須項目の回答が完了しました．次へ進めます．'
              : 'Q1〜Q5 すべてを選択してください．'}
          </span>
          <button
            type="submit"
            disabled={!allAnswered || submitted}
            className="ui-control inline-flex items-center gap-2 rounded-lg bg-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{submitted ? '保存中...' : '評価を保存して次へ進む'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
