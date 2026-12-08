import React, { useEffect, useRef } from 'react';
import { CheckSquare, Play } from 'lucide-react';

interface TrialReadyGateProps {
  isOpen: boolean;
  blockIndex: number;
  totalBlocks: number;
  withinBlockIndex: number;
  totalInBlock: number;
  isPractice: boolean;
  justSavedPrevious: boolean;
  onStartTrial: () => void;
}

/**
 * 案C＋進捗ステップチップ：ライトベール・レイヤ型開始ゲート（500ms 遷移・Z軸拡大なし）
 * - 実際の LMS 画面の上に白半透明フロストベールを重ね，開始前の先読みを防ぎつつレイヤ感を演出
 * - 上部に「1 完了 → 2 次 → 3」の進捗ステップチップを表示し，課題の進行と切替を明確化
 * - すべての試行で中央開始ボタンによりカーソル初期位置を画面中央に統一する
 */
export const TrialReadyGate: React.FC<TrialReadyGateProps> = ({
  isOpen,
  blockIndex,
  totalBlocks,
  withinBlockIndex,
  totalInBlock,
  isPractice,
  justSavedPrevious,
  onStartTrial
}) => {
  const startBtnRef = useRef<HTMLButtonElement | null>(null);
  const isFirstInBlock = withinBlockIndex === 0;
  const safeTotal = Math.max(1, totalInBlock);

  useEffect(() => {
    if (isOpen) {
      startBtnRef.current?.focus();
    }
  }, [isOpen, blockIndex, withinBlockIndex]);

  return (
    <div
      data-testid="trial-ready-layer"
      aria-hidden={!isOpen}
      className={`absolute inset-0 z-40 flex items-center justify-center px-6 transition-[opacity,visibility] duration-500 ease-out ${
        isOpen
          ? 'visible bg-[#f8fafc]/76 backdrop-blur-md opacity-100 pointer-events-auto'
          : 'invisible bg-[#f8fafc]/0 backdrop-blur-none opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`w-full max-w-md rounded-2xl border border-slate-300 bg-white p-7 text-center shadow-[0_14px_36px_rgba(15,23,42,0.12)] ring-4 ring-[#1d4ed8]/10 space-y-4 transition-all duration-500 ease-out ${
          isOpen ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'
        }`}
      >
        {/* 1 完了 → 2 次 → 3 ステップ進捗チップ */}
        <div
          aria-label="課題の進捗ステップ"
          className="flex flex-wrap items-center justify-center gap-1.5 text-sm font-bold tabular-nums"
        >
          {Array.from({ length: safeTotal }, (_, i) => {
            const isDone = i < withinBlockIndex;
            const isCurrent = i === withinBlockIndex;
            const label = isDone
              ? `${i + 1} 完了`
              : isCurrent
                ? isFirstInBlock
                  ? `${i + 1} 開始`
                  : `${i + 1} 次`
                : `${i + 1}`;

            return (
              <React.Fragment key={i}>
                {i > 0 && (
                  <span className="text-slate-400 font-semibold" aria-hidden="true">
                    →
                  </span>
                )}
                <span
                  className={`rounded-full px-3 py-0.5 whitespace-nowrap ${
                    isDone
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : isCurrent
                        ? 'bg-[#1d4ed8] text-white'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}
                >
                  {label}
                </span>
              </React.Fragment>
            );
          })}
        </div>

        {justSavedPrevious && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-1 text-sm font-bold text-[#1d4ed8]">
            <CheckSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>課題 {withinBlockIndex} を保存しました</span>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="text-sm font-semibold text-slate-600 tabular-nums">
            {isPractice
              ? `練習課題（${withinBlockIndex + 1} / ${safeTotal}）`
              : `画面 ${blockIndex + 1} / ${totalBlocks} ・ 残り ${safeTotal - withinBlockIndex} 問`}
          </div>
          <h1 className="text-xl font-bold text-slate-950">
            {isFirstInBlock ? '新しい画面の課題を開始します' : '次の課題へ進みます'}
          </h1>
          <p className="text-sm text-slate-600">
            ボタンを押すと課題指示と画面が表示されます．
          </p>
        </div>

        <div className="pt-1">
          <button
            ref={startBtnRef}
            type="button"
            disabled={!isOpen}
            onClick={onStartTrial}
            className="ui-control inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-7 py-3 text-base font-bold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>
              {isFirstInBlock
                ? `課題 ${withinBlockIndex + 1} を開始する`
                : `課題 ${withinBlockIndex + 1}（${withinBlockIndex + 1} / ${safeTotal}）を開始する`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
