import React from 'react';
import { CheckSquare, Flag, Layers, Play, StepForward } from 'lucide-react';

interface TrialReadyGateProps {
  isOpen: boolean;
  blockIndex: number;
  totalBlocks: number;
  withinBlockIndex: number;
  totalInBlock: number;
  isPractice: boolean;
  lastOutcomeLabel?: string | null;
  onStartTrial: (startPos?: [number, number]) => void;
}

/**
 * 不透明な実験前待機ゲート（先読み遮断＋中央カーソルリセット＋画面切替/同画面続行の明確な視覚区別）
 */
export const TrialReadyGate: React.FC<TrialReadyGateProps> = ({
  isOpen,
  blockIndex,
  totalBlocks,
  withinBlockIndex,
  totalInBlock,
  isPractice,
  lastOutcomeLabel = null,
  onStartTrial
}) => {
  const isFirstInBlock = withinBlockIndex === 0;
  const isMainStart = !isPractice && blockIndex === 0 && isFirstInBlock;
  const isUiSwitch = !isPractice && blockIndex > 0 && isFirstInBlock;
  const isMajorTransition = isMainStart || isUiSwitch;
  const safeTotal = Math.max(1, totalInBlock);

  const kicker = isPractice
    ? `練習フェーズ ・ 課題 ${withinBlockIndex + 1} / ${safeTotal}`
    : isMainStart
      ? `本番実験スタート ・ 画面 1 / ${totalBlocks}`
      : isUiSwitch
        ? `画面デザイン変更 ・ 画面 ${blockIndex} → 画面 ${blockIndex + 1}`
        : `同じ画面で続行 ・ 画面 ${blockIndex + 1} / ${totalBlocks}`;

  const heading = isPractice
    ? isFirstInBlock
      ? 'まずは練習課題を行います'
      : '次の練習課題へ進みます'
    : isMainStart
      ? 'ここから本番実験を開始します'
      : isUiSwitch
        ? `新しい画面（画面 ${blockIndex + 1}）へ切り替わります`
        : `次の課題（課題 ${withinBlockIndex + 1} / ${safeTotal}）へ進みます`;

  const descriptionLines: [string, string] = isPractice
    ? [
        '操作に慣れるための練習です（本番の集計には含まれません）．',
        '準備ができたら，マウスで下のボタンを押してください．'
      ]
    : isMainStart
      ? [
          `本番では ${totalBlocks} 種類の画面を各 ${safeTotal} 問ずつ体験します．`,
          '正確さを意識して，マウスで操作してください．'
        ]
      : isUiSwitch
        ? [
            '先ほどとは異なるレイアウト・操作方式に変わります．',
            '準備ができたら，下のボタンから開始してください．'
          ]
        : [
            '画面デザインや操作方式は変わりません．',
            'ボタンを押すと次の課題指示が表示されます．'
          ];

  const buttonLabel = isPractice
    ? `練習 ${withinBlockIndex + 1} を開始する`
    : isMainStart
      ? '本番実験（画面 1 ・ 課題 1）を開始する'
      : isUiSwitch
        ? `画面 ${blockIndex + 1}（課題 1）を開始する`
        : `課題 ${withinBlockIndex + 1} を開始する`;

  return (
    <div
      data-testid="trial-ready-layer"
      data-gate-mode={
        isPractice ? 'practice' : isMainStart ? 'main-start' : isUiSwitch ? 'ui-switch' : 'same-ui'
      }
      aria-hidden={!isOpen}
      className={`absolute inset-0 z-40 flex items-center justify-center bg-[#f3f3f4] px-6 py-4 transition-opacity duration-150 ease-out overflow-y-auto ${
        isOpen ? 'visible opacity-100 pointer-events-auto' : 'invisible opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`my-auto w-full rounded-[24px] bg-white text-center space-y-6 [@media(max-height:680px)]:space-y-4 ${
          isMajorTransition
            ? 'max-w-2xl px-10 py-10 sm:px-12 sm:py-11 [@media(max-height:680px)]:py-7 shadow-[0_10px_32px_rgba(29,78,216,0.12)] ring-2 ring-[#1d4ed8]/30'
            : 'max-w-xl px-9 py-9 sm:px-11 sm:py-10 [@media(max-height:680px)]:py-7 shadow-[0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.06]'
        }`}
      >
        {!isPractice && (
          <div
            className="flex items-center justify-center gap-2"
            aria-label={`全体進捗 ${blockIndex + 1} / ${totalBlocks}`}
          >
            {Array.from({ length: totalBlocks }).map((_, i) => (
              <span
                key={i}
                className={`h-2 flex-1 max-w-11 rounded-full ${
                  i < blockIndex
                    ? 'bg-zinc-800'
                    : i === blockIndex
                      ? 'bg-[#1d4ed8]'
                      : 'bg-zinc-200'
                }`}
              />
            ))}
          </div>
        )}

        {lastOutcomeLabel && (
          <div className="flex justify-center">
            <span
              data-testid="trial-outcome-badge"
              className="inline-flex items-center gap-2 rounded-full bg-[#eef7f0] px-4 py-1.5 text-sm font-semibold text-[#166534] ring-1 ring-[#bbf7d0]"
            >
              <CheckSquare className="h-4 w-4 shrink-0 text-[#15803d]" aria-hidden="true" />
              <span>{lastOutcomeLabel}</span>
            </span>
          </div>
        )}

        <div className="space-y-3.5 [@media(max-height:680px)]:space-y-2.5">
          <div className="flex justify-center">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold tabular-nums whitespace-nowrap ${
                isMajorTransition
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-zinc-100 text-zinc-700'
              }`}
            >
              {isMainStart && <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {isUiSwitch && <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {!isPractice && !isMajorTransition && (
                <StepForward className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{kicker}</span>
            </span>
          </div>

          <h1
            className={`font-semibold tracking-tight text-zinc-950 ${
              isMajorTransition ? 'text-2xl sm:text-[28px] leading-snug' : 'text-2xl leading-snug'
            }`}
          >
            {heading}
          </h1>

          <p className="text-base leading-[1.7] text-zinc-600">
            <span className="inline-block">{descriptionLines[0]}</span>
            <br className="hidden sm:inline" />
            <span className="inline-block">{descriptionLines[1]}</span>
          </p>
        </div>

        <div className="pt-2 [@media(max-height:680px)]:pt-1">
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
            className={`ui-control inline-flex items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-base font-semibold text-white whitespace-nowrap cursor-pointer ${
              isMajorTransition
                ? 'bg-[#1d4ed8] hover:bg-[#1e40af]'
                : 'bg-zinc-900 hover:bg-zinc-800'
            }`}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
