import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  MoveHorizontal,
  RotateCcw
} from 'lucide-react';
import type { InstructionMode, PlannedTrial, TrialRecord } from '../types/experiment';

interface CornerMissionWidgetProps {
  trial: PlannedTrial;
  record: TrialRecord;
  instructionMode: InstructionMode;
  blockProgressLabel: string;
  lastCompletionText: string;
  onToggleCollapseCount: () => void;
  onRevertToBaseline: () => void;
  onAbortExperiment: () => void;
}

export const CornerMissionWidget: React.FC<CornerMissionWidgetProps> = ({
  trial,
  record,
  instructionMode,
  blockProgressLabel,
  lastCompletionText,
  onToggleCollapseCount,
  onRevertToBaseline,
  onAbortExperiment
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  const [side, setSide] = useState<'left' | 'right'>('right');
  const anchorClass = side === 'left' ? 'left-6 bottom-6' : 'right-6 bottom-6';

  const showHistoryNotice =
    trial.triggerMode === 'history-triggered' &&
    trial.isPostTrigger &&
    trial.withinBlockIndex === 1 &&
    !record.revertedToBaseline;

  const handleReturnClick = () => {
    if (trial.isPractice) {
      onAbortExperiment();
      return;
    }
    setConfirmExit(true);
  };

  if (collapsed) {
    return (
      <div className={`animate-panel-reveal fixed ${anchorClass} z-40 flex items-center gap-2`}>
        <button
          type="button"
          onClick={handleReturnClick}
          className="ui-control inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-semibold text-zinc-800 shadow-lg hover:bg-zinc-50 whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>選定画面へ戻る</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setCollapsed(false);
            onToggleCollapseCount();
          }}
          className="ui-control inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-bold text-white shadow-lg hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
        >
          <span>現在の課題を開く（{blockProgressLabel}）</span>
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="現在の課題指示"
      className={`animate-panel-reveal fixed ${anchorClass} z-40 w-[370px] max-w-[calc(100vw-2rem)] rounded-xl border border-zinc-300 bg-white p-4 text-zinc-900 shadow-xl space-y-2.5`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-2.5">
        <div className="flex items-center gap-2 text-sm font-bold text-zinc-800 tabular-nums whitespace-nowrap">
          <span className="rounded-md border border-zinc-300 bg-zinc-100 px-2.5 py-0.5 text-zinc-900">
            {trial.isPractice ? '練習課題' : `課題 ${blockProgressLabel}`}
          </span>
          {!confirmExit && (
            <button
              type="button"
              onClick={handleReturnClick}
              className="ui-control inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-0.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>選定画面へ戻る</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="課題枠を左右反対の角へ移す"
            aria-label="課題枠を左右反対の角へ移す"
            onClick={() => setSide(side === 'left' ? 'right' : 'left')}
            className="ui-control rounded-md p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 cursor-pointer"
          >
            <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            title="課題を小さく畳む"
            aria-label="課題を小さく畳む"
            onClick={() => {
              setCollapsed(true);
              onToggleCollapseCount();
            }}
            className="ui-control rounded-md p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 cursor-pointer"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {confirmExit && (
        <div className="animate-panel-reveal flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm">
          <span className="font-semibold text-zinc-950">実験を中断して戻りますか？</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onAbortExperiment}
              className="ui-control rounded-md bg-zinc-900 px-3 py-1 font-semibold text-white hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
            >
              中断して戻る
            </button>
            <button
              type="button"
              onClick={() => setConfirmExit(false)}
              className="ui-control rounded-md border border-zinc-300 bg-white px-3 py-1 font-medium text-zinc-700 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
            >
              続ける
            </button>
          </div>
        </div>
      )}

      {instructionMode === 'accuracy-priority' && (
        <div className="rounded-lg border border-amber-300 bg-amber-50/90 px-3 py-1.5 text-sm font-semibold text-amber-950">
          正確性重視：できるだけ間違えないよう，2026年度と項目名を確認してから保存してください．
        </div>
      )}

      {lastCompletionText && (
        <div className="animate-panel-reveal rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm font-semibold text-zinc-800">
          直前保存：{lastCompletionText}
        </div>
      )}

      {showHistoryNotice && (
        <div className="animate-panel-reveal rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-800">
          先ほどの操作履歴に応じて表示構成が切り替わりました．
        </div>
      )}

      <p className="text-sm font-semibold leading-relaxed text-zinc-950">
        {trial.mission.fullInstruction}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2">
        {trial.canRevert && !record.revertedToBaseline ? (
          <button
            type="button"
            onClick={onRevertToBaseline}
            className="ui-control inline-flex items-center gap-1.5 rounded-md border border-zinc-900 bg-zinc-100 px-3.5 py-1.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>標準表示（U00）に戻す</span>
          </button>
        ) : record.revertedToBaseline ? (
          <span className="text-sm font-semibold text-zinc-900">標準表示へ戻し済み</span>
        ) : (
          <span className="text-sm text-zinc-500">
            {instructionMode === 'accuracy-priority' ? '誤操作に注意して進めてください' : 'マイペースで操作してください'}
          </span>
        )}
      </div>
    </aside>
  );
};
