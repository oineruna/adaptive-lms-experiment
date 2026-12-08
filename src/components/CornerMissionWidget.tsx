import React, { useEffect, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { InstructionMode, PlannedTrial, TrialRecord } from '../types/experiment';

interface CornerMissionWidgetProps {
  trial: PlannedTrial;
  record: TrialRecord | null;
  instructionMode: InstructionMode;
  blockProgressLabel: string;
  withinBlockIndex: number;
  totalInBlock: number;
  isReadyGateOpen?: boolean;
  devMode?: boolean;
  canAbort?: boolean;
  onRevertToBaseline: () => void;
  onAbortExperiment: () => void;
}

/**
 * 案C：白地＋下線青ハイライトで【...】部分を明瞭表示
 */
function renderHighlightedInstruction(text: string): React.ReactNode {
  const parts = text.split(/(【[^】]+】)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('【') && part.endsWith('】')) {
      const inner = part.slice(1, -1);
      return (
        <span
          key={idx}
          className="mx-1 inline-block rounded-sm border-b-2 border-[#2563eb] bg-[#eff6ff] px-2 py-0.5 font-bold text-slate-950"
        >
          {inner}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const CornerMissionWidget: React.FC<CornerMissionWidgetProps> = ({
  trial,
  record,
  instructionMode,
  blockProgressLabel,
  withinBlockIndex,
  totalInBlock,
  isReadyGateOpen = false,
  devMode = false,
  canAbort = false,
  onRevertToBaseline,
  onAbortExperiment
}) => {
  const [confirmExit, setConfirmExit] = useState(false);

  useEffect(() => {
    setConfirmExit(false);
  }, [trial.globalIndex]);

  const showHistoryNotice =
    trial.triggerMode === 'history-triggered' &&
    trial.isPostTrigger &&
    trial.withinBlockIndex === 1 &&
    !record?.revertedToBaseline;

  const handleReturnClick = () => {
    if (trial.isPractice) {
      onAbortExperiment();
      return;
    }
    setConfirmExit(true);
  };

  // 下辺進捗ゲージ：開始レイヤ表示中は完了分，開始と同時に 500ms かけて現在課題まで伸長
  const safeTotal = Math.max(1, totalInBlock);
  const progressUnits = isReadyGateOpen ? withinBlockIndex : withinBlockIndex + 1;
  const gaugePercent = Math.min(100, Math.max(0, (progressUnits / safeTotal) * 100));

  return (
    <aside
      aria-label="現在の課題指示"
      className="relative z-50 shrink-0 border-b border-slate-200 bg-white text-slate-900"
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="inline-flex items-center rounded-md border-[1.5px] border-[#1d4ed8] bg-white px-2.5 py-0.5 text-sm font-bold text-[#1d4ed8] tabular-nums whitespace-nowrap">
            {trial.isPractice ? `練習 ${blockProgressLabel}` : `課題 ${blockProgressLabel}`}
          </span>
          {isReadyGateOpen ? (
            <p className="text-sm font-semibold text-slate-500">
              中央の開始ボタンを押すと課題指示と画面が表示されます
            </p>
          ) : (
            <p
              key={trial.globalIndex}
              className="animate-stage-enter text-[15px] font-bold leading-snug text-slate-950"
            >
              {renderHighlightedInstruction(trial.mission.fullInstruction)}
            </p>
          )}
          {!isReadyGateOpen && instructionMode === 'accuracy-priority' && (
            <span className="text-sm font-medium text-slate-500 whitespace-nowrap">
              （確認してから保存）
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 text-sm font-semibold tabular-nums">
          {devMode && (
            <span className="rounded-md border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-sm font-semibold text-slate-700 whitespace-nowrap">
              C: 次問 / Shift+C: 次UI
            </span>
          )}
          {trial.canRevert && !record?.revertedToBaseline && (
            <button
              type="button"
              onClick={onRevertToBaseline}
              className="ui-control inline-flex items-center gap-1 rounded-lg bg-[#1d4ed8] px-3 py-1 text-sm font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>標準UIへ</span>
            </button>
          )}
          {record?.revertedToBaseline && (
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-sm text-[#1d4ed8] whitespace-nowrap">
              標準UI中
            </span>
          )}
          {canAbort && (
            <button
              type="button"
              onClick={handleReturnClick}
              className="ui-control inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>設定へ戻る</span>
            </button>
          )}
        </div>
      </div>

      {/* 下辺 3px 進捗ライン（500ms スムーズ伸長） */}
      <div className="h-[3px] w-full bg-slate-200/80 overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-[#1d4ed8] transition-[width] duration-500 ease-out"
          style={{ width: `${gaugePercent}%` }}
        />
      </div>

      {showHistoryNotice && (
        <div className="border-t border-blue-200 bg-blue-50 px-5 py-1 text-center text-sm font-semibold text-[#1e3a8a]">
          操作履歴に応じて画面構成が切り替わりました．
        </div>
      )}

      {confirmExit && (
        <div className="border-t border-slate-200 bg-slate-50 px-5 py-2 text-sm">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-900">実験を中断して設定画面へ戻りますか？</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onAbortExperiment}
                className="ui-control rounded-lg bg-[#1d4ed8] px-3.5 py-1 font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
              >
                中断して戻る
              </button>
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="ui-control rounded-lg border border-slate-300 bg-white px-3.5 py-1 font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              >
                続ける
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
