import React from 'react';
import { Play } from 'lucide-react';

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
 * ライトベール・レイヤ型開始ゲート（800ms 純粋イージング透過・上下スライドなし）
 * - 開始前の先読みを防ぐために backdrop-blur を使用（avoid-ai-design-ignore: K3）
 * - 外光リングや二重ピルバッジを排した 1px 境界＋簡潔な進捗表示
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
  const isFirstInBlock = withinBlockIndex === 0;
  const safeTotal = Math.max(1, totalInBlock);

  return (
    <div
      data-testid="trial-ready-layer"
      aria-hidden={!isOpen}
      // avoid-ai-design-ignore: K3
      className={`absolute inset-0 z-40 flex items-center justify-center px-6 transition-[opacity,visibility] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isOpen
          ? 'visible bg-[#f8fafc]/76 backdrop-blur-md opacity-100 pointer-events-auto'
          : 'invisible bg-[#f8fafc]/0 backdrop-blur-none opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`w-full max-w-md rounded-xl border border-slate-300 bg-white p-6 text-center shadow-[0_12px_32px_rgba(15,23,42,0.10)] space-y-4 transition-opacity duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="space-y-1.5">
          <div className="text-sm font-medium text-slate-600 tabular-nums">
            {isPractice
              ? `練習課題（${withinBlockIndex + 1} / ${safeTotal}）`
              : `画面 ${blockIndex + 1} / ${totalBlocks} ・ 課題 ${withinBlockIndex + 1} / ${safeTotal}`}
            {justSavedPrevious ? `（課題 ${withinBlockIndex} を保存済み）` : ''}
          </div>
          <h1 className="text-lg font-semibold text-slate-950">
            {isPractice
              ? isFirstInBlock
                ? '練習課題を開始します'
                : '次の練習課題へ進みます'
              : isFirstInBlock
                ? '新しい画面の課題を開始します'
                : '次の課題へ進みます'}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            {isPractice
              ? '操作に慣れるための練習です（本番の集計には含まれません）．マウスでボタンを押して開始してください．'
              : 'マウスでボタンを押すと課題指示と画面が表示されます．'}
          </p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            disabled={!isOpen}
            onClick={onStartTrial}
            className="ui-control inline-flex items-center justify-center gap-2 rounded-md bg-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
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
