import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from 'lucide-react';
import type { InstructionMode, PlannedTrial, TrialRecord } from '../types/experiment';

interface CornerMissionWidgetProps {
  trial: PlannedTrial;
  record: TrialRecord;
  instructionMode: InstructionMode;
  blockProgressLabel: string;
  onToggleCollapseCount: () => void;
  onInstructionRecheck: () => void;
  onRevertToBaseline: () => void;
  onAbortExperiment: () => void;
}

export const CornerMissionWidget: React.FC<CornerMissionWidgetProps> = ({
  trial,
  record,
  instructionMode,
  blockProgressLabel,
  onToggleCollapseCount,
  onInstructionRecheck,
  onRevertToBaseline,
  onAbortExperiment
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  useEffect(() => {
    setConfirmExit(false);
  }, [trial.globalIndex]);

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
    setCollapsed(false);
    setConfirmExit(true);
  };

  if (collapsed) {
    return (
      <div className="animate-panel-reveal fixed right-5 bottom-4 z-40 flex flex-wrap items-center gap-2">
        {trial.canRevert && !record.revertedToBaseline && (
          <button
            type="button"
            onClick={onRevertToBaseline}
            className="ui-control inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-3.5 py-2 text-sm font-semibold text-blue-900 shadow-md hover:bg-blue-50 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>標準UIへ</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setCollapsed(false);
            onInstructionRecheck();
          }}
          className="ui-control inline-flex items-center gap-2 rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-bold text-white shadow-md hover:bg-[#1d4ed8] whitespace-nowrap cursor-pointer"
        >
          <span>お題を開く（{blockProgressLabel}）</span>
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="現在の課題指示"
      className="animate-panel-reveal fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[min(1160px,calc(100vw-1.5rem))] rounded-xl border border-blue-300 bg-[#eff6ff] px-4 py-2.5 text-[#1e3a8a] shadow-lg space-y-2"
    >
      {confirmExit && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm">
          <span className="font-semibold text-blue-950">実験を中断して選定画面へ戻りますか？</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onAbortExperiment}
              className="ui-control rounded-md bg-[#2563eb] px-3 py-1 font-semibold text-white hover:bg-[#1d4ed8] whitespace-nowrap cursor-pointer"
            >
              中断して戻る
            </button>
            <button
              type="button"
              onClick={() => setConfirmExit(false)}
              className="ui-control rounded-md border border-blue-200 bg-white px-3 py-1 font-medium text-blue-900 hover:bg-blue-50 whitespace-nowrap cursor-pointer"
            >
              続ける
            </button>
          </div>
        </div>
      )}

      {showHistoryNotice && (
        <div className="rounded-md bg-blue-100/80 px-3 py-1 text-xs font-semibold text-blue-900">
          操作履歴に応じて画面構成が切り替わりました．
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <p className="text-sm sm:text-base font-bold text-[#172554] leading-snug">
            {trial.mission.fullInstruction}
          </p>
          {instructionMode === 'accuracy-priority' && (
            <span className="text-xs font-medium text-blue-700 whitespace-nowrap">
              ※確認して保存
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 text-xs font-semibold tabular-nums">
          <span className="rounded-md bg-blue-100 px-2.5 py-1 text-blue-900 whitespace-nowrap">
            {trial.isPractice ? `練習 ${blockProgressLabel}` : `${blockProgressLabel}`}
          </span>

          {trial.canRevert && !record.revertedToBaseline && (
            <button
              type="button"
              onClick={onRevertToBaseline}
              className="ui-control inline-flex items-center gap-1 rounded-md bg-[#2563eb] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#1d4ed8] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>標準UIへ</span>
            </button>
          )}
          {record.revertedToBaseline && (
            <span className="rounded-md bg-blue-200/70 px-2 py-1 text-blue-950 whitespace-nowrap">
              標準UI中
            </span>
          )}

          <button
            type="button"
            onClick={handleReturnClick}
            className="ui-control inline-flex items-center gap-1 rounded-md border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-900 hover:bg-blue-100/60 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>戻る</span>
          </button>
          <button
            type="button"
            title="お題バーを畳む"
            aria-label="お題バーを畳む"
            onClick={() => {
              setCollapsed(true);
              onToggleCollapseCount();
            }}
            className="ui-control rounded-md border border-blue-200 bg-white p-1 text-blue-800 hover:bg-blue-100/60 cursor-pointer"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
};
