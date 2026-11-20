import React, { useState } from 'react';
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
          controlRating: scores.controlRating,
          preferenceRating: scores.preferenceRating,
          naturalnessRating: scores.naturalnessRating
        },
        comment.trim(),
        askTriggerNotice ? triggerNote.trim() : undefined
      )
    );
  };

  return (
    <div className="min-h-screen bg-[#f6f6f5] px-4 py-5">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-4xl rounded-xl border border-zinc-300 bg-white p-6 space-y-4 animate-stage-enter"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3">
          <div>
            <div className="text-sm font-semibold text-zinc-600 tabular-nums">
              ブロック評価（{blockIndex + 1} / {totalBlocks}）
            </div>
            <h1 className="text-xl font-bold text-zinc-950">
              直前の表示方式についての主観評価（{spec.shortLabel}）
            </h1>
          </div>
          {revertedInBlock && (
            <span className="rounded-md border border-zinc-300 bg-zinc-100 px-3 py-1 text-sm font-semibold text-zinc-800 whitespace-nowrap">
              標準表示へ戻し済み
            </span>
          )}
        </div>

        <div className="space-y-3">
          {EVALUATION_QUESTIONS.map((q, idx) => (
            <fieldset key={q.key} className="rounded-lg border border-zinc-200 bg-zinc-50/70 px-4 py-3 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-zinc-950">
                  Q{idx + 1}. {q.label}
                </span>
                <span className="text-sm text-zinc-600 whitespace-nowrap">
                  {q.lowAnchor} 〜 {q.highAnchor}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-2 tabular-nums">
                {[1, 2, 3, 4, 5, 6, 7].map(val => {
                  const active = scores[q.key] === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setScores(prev => ({ ...prev, [q.key]: val }))}
                      className={`ui-control rounded-md border py-1.5 text-base font-bold transition-colors cursor-pointer ${
                        active
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-300 bg-white text-zinc-900 hover:border-zinc-500'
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
            <div className="space-y-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5">
              <label className="block text-sm font-bold text-zinc-900">
                途中の画面切替（試行1から2）の印象（任意）
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['自然に受け入れられた', '突然変わり驚いた', '変化にあまり気づかなかった'].map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setTriggerNote(tag)}
                    className={`ui-control rounded-md border px-3 py-1 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      triggerNote === tag
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className={`block space-y-1 ${askTriggerNotice ? '' : 'md:col-span-2'}`}>
            <span className="block text-sm font-bold text-zinc-900">
              気になった操作感・理由メモ（任意）
            </span>
            <input
              type="text"
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="例：一覧は見やすいが右に目線を動かすのが気になった，など"
              className="w-full rounded-md border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-zinc-200 pt-3">
          <span className="text-sm text-zinc-600">
            {allAnswered ? 'すべて選択済みです' : '5問すべてに1〜7を選択してください'}
          </span>
          <button
            type="submit"
            disabled={!allAnswered}
            className="ui-control inline-flex items-center gap-2 rounded-md bg-zinc-900 px-6 py-2.5 text-base font-bold text-white transition-colors hover:bg-zinc-800 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>評価を保存して次へ進む</span>
          </button>
        </div>
      </form>
    </div>
  );
};
