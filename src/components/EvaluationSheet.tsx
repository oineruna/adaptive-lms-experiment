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

export const EvaluationSheet: React.FC<EvaluationSheetProps> = ({
  blockIndex,
  totalBlocks,
  uiId,
  triggerMode,
  revertedInBlock,
  onSubmit
}) => {
  const [scores, setScores] = useState<Record<string, number>>({});
  const [triggerNote, setTriggerNote] = useState<string>('');
  const [comment, setComment] = useState<string>('');

  const spec = UI_CATALOG_MAP[uiId];
  const allAnswered = EVALUATION_QUESTIONS.every(q => typeof scores[q.key] === 'number');
  const askTriggerNotice = triggerMode === 'history-triggered' && uiId !== 'u00';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) return;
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
        comment.trim(),
        askTriggerNotice ? triggerNote.trim() : undefined
      )
    );
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] px-6 py-6 text-slate-900 flex items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="animate-stage-enter w-full max-w-3xl rounded-2xl border border-slate-300 bg-white p-7 shadow-sm space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1d4ed8] tabular-nums">
              <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                画面アンケート（{blockIndex + 1} / {totalBlocks}）
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              直前の画面（画面 {blockIndex + 1}：{spec.brandTitle}）についてのアンケート
            </h1>
          </div>
          {revertedInBlock && (
            <span className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-900 whitespace-nowrap">
              標準表示へ戻し済み
            </span>
          )}
        </div>

        <div className="space-y-3">
          {EVALUATION_QUESTIONS.map((q, idx) => (
            <fieldset
              key={q.key}
              className="rounded-xl border border-slate-200 bg-[#fafbfc] px-4 py-3.5 space-y-2.5"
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
                      aria-checked={active}
                      onClick={() => setScores(prev => ({ ...prev, [q.key]: val }))}
                      className={`ui-control rounded-lg border py-1.5 text-base font-bold cursor-pointer ${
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

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {askTriggerNotice && (
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <label className="block text-sm font-bold text-slate-900">
                途中の画面切替（試行1から2）の印象（任意）
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['自然に受け入れられた', '突然変わり驚いた', '変化にあまり気づかなかった'].map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setTriggerNote(tag)}
                    className={`ui-control rounded-lg border px-3 py-1 text-sm font-medium whitespace-nowrap cursor-pointer ${
                      triggerNote === tag
                        ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                        : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className={`block space-y-1.5 ${askTriggerNotice ? '' : 'md:col-span-2'}`}>
            <span className="block text-sm font-bold text-slate-900">
              気になった操作感・理由メモ（任意）
            </span>
            <input
              type="text"
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="例：一覧は見やすいが右に目線を動かすのが気になった，など"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1d4ed8] focus:outline-none"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
          <span className="text-sm text-slate-600">
            {allAnswered ? 'すべて選択済みです．' : '4問すべてに 1〜7 を選択してください．'}
          </span>
          <button
            type="submit"
            disabled={!allAnswered}
            className="ui-control inline-flex items-center gap-2 rounded-lg bg-[#1d4ed8] px-6 py-2.5 text-base font-bold text-white hover:bg-[#1e40af] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>
              {blockIndex + 1 >= totalBlocks
                ? '評価を保存して最終アンケートへ'
                : '評価を保存して次へ進む'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
