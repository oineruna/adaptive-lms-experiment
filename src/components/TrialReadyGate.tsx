import React from 'react';
import { Play } from 'lucide-react';

interface TrialReadyGateProps {
  isOpen: boolean;
  blockIndex: number;
  totalBlocks: number;
  withinBlockIndex: number;
  totalInBlock: number;
  isPractice: boolean;
  onStartTrial: (startPos?: [number, number]) => void;
}

/**
 * 不透明な実験前待機ゲート（120msのキレのある切替・先読み完全遮断）
 * - 練習／本番開始／新しい画面への切替／同画面の次課題の4状態を明確に区別する
 */
export const TrialReadyGate: React.FC<TrialReadyGateProps> = ({
  isOpen,
  blockIndex,
  totalBlocks,
  withinBlockIndex,
  totalInBlock,
  isPractice,
  onStartTrial
}) => {
  const isFirstInBlock = withinBlockIndex === 0;
  const isMainStart = !isPractice && blockIndex === 0 && isFirstInBlock;
  const isUiSwitch = !isPractice && blockIndex > 0 && isFirstInBlock;
  const safeTotal = Math.max(1, totalInBlock);

  const kicker = isPractice
    ? `練習フェーズ ・ 課題 ${withinBlockIndex + 1} / ${safeTotal}`
    : isMainStart
      ? `本番実験スタート ・ 画面 1 / ${totalBlocks}`
      : isUiSwitch
        ? `画面切替 ・ 画面 ${blockIndex + 1} / ${totalBlocks}`
        : `画面 ${blockIndex + 1} / ${totalBlocks} ・ 課題 ${withinBlockIndex + 1} / ${safeTotal}`;

  const heading = isPractice
    ? isFirstInBlock
      ? 'まずは練習課題を行います'
      : '次の練習課題へ進みます'
    : isMainStart
      ? 'ここから本番実験を開始します'
      : isUiSwitch
        ? `画面 ${blockIndex + 1} へ切り替わります`
        : '同じ画面で次の課題へ進みます';

  const description = isPractice
    ? '操作に慣れるための練習です（本番の集計には含まれません）．準備ができたらマウスで押してください．'
    : isMainStart
      ? `本番では ${totalBlocks} 種類の画面を各 ${safeTotal} 問ずつ体験します．正確さを意識してマウスで操作してください．`
      : isUiSwitch
        ? 'ここから先ほどとは異なる画面デザイン・操作方式になります．準備ができたら開始してください．'
        : '画面構成は変わりません．ボタンを押すと次の課題指示と画面が表示されます．';

  const buttonLabel = isPractice
    ? `練習 ${withinBlockIndex + 1} を開始する`
    : isMainStart
      ? '本番実験（画面 1 ・ 課題 1）を開始する'
      : isUiSwitch
        ? `画面 ${blockIndex + 1}（課題 1）を開始する`
        : `課題 ${withinBlockIndex + 1} を開始する`;

  const topAccentClass = isPractice
    ? 'bg-emerald-600'
    : isMainStart || isUiSwitch
      ? 'bg-[#1d4ed8]'
      : 'bg-slate-400';

  const kickerPillClass = isPractice
    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
    : isMainStart || isUiSwitch
      ? 'border-blue-200 bg-blue-50 text-[#1d4ed8]'
      : 'border-slate-200 bg-slate-100 text-slate-700';

  return (
    <div
      data-testid="trial-ready-layer"
      aria-hidden={!isOpen}
      className={`absolute inset-0 z-40 flex items-center justify-center bg-[#edf1f6] bg-[radial-gradient(rgba(148,163,184,0.28)_1px,transparent_1px)] [background-size:20px_20px] px-6 transition-opacity duration-150 ease-out ${
        isOpen ? 'visible opacity-100 pointer-events-auto' : 'invisible opacity-0 pointer-events-none'
      }`}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-300/90 bg-white text-center shadow-[0_20px_48px_-14px_rgba(15,23,42,0.14),0_2px_8px_rgba(15,23,42,0.05)]">
        <div className={`h-1.5 w-full ${topAccentClass}`} aria-hidden="true" />
        <div className="px-8 py-8 space-y-6">
          {!isPractice && (
            <div className="space-y-2" aria-label={`全体進捗 ${blockIndex + 1} / ${totalBlocks}`}>
              <div className="flex items-center justify-center gap-1.5">
                {Array.from({ length: totalBlocks }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 max-w-9 rounded-full ${
                      i < blockIndex
                        ? 'bg-slate-800'
                        : i === blockIndex
                          ? 'bg-[#1d4ed8]'
                          : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex justify-center">
              <span
                className={`inline-flex items-center rounded-md border px-3 py-1 text-sm font-semibold tabular-nums ${kickerPillClass}`}
              >
                {kicker}
              </span>
            </div>
            <h1 className="text-[22px] font-semibold tracking-tight text-slate-950">{heading}</h1>
            <p className="text-[15px] leading-relaxed text-slate-600">{description}</p>
          </div>

          <div className="pt-1">
            <button
              type="button"
              disabled={!isOpen}
              onClick={e =>
                onStartTrial(
                  e.clientX > 0 || e.clientY > 0
                    ? [Math.round(e.clientX), Math.round(e.clientY)]
                    : undefined
                )
              }
              className="ui-control inline-flex items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-8 py-3 text-[15px] font-semibold text-white shadow-[0_2px_8px_rgba(29,78,216,0.25)] hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{buttonLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
