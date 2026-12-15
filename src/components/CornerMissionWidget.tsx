import React, { useEffect, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { DOMAIN_AREAS } from '../data/uiCatalog';
import { domainIcon } from './uis/CoreNavUis';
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
 * お題テキスト内の【...】を高コントラスト白地＋青枠チップで明瞭強調する
 */
function renderHighlightedInstruction(text: string): React.ReactNode {
  const parts = text.split(/(【[^】]+】)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('【') && part.endsWith('】')) {
      const inner = part.slice(1, -1);
      return (
        <span
          key={idx}
          className="mx-1 inline-block rounded-lg border-2 border-[#1d4ed8] bg-white px-2.5 py-0.5 font-semibold text-[#1e3a8a]"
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

  const safeTotal = Math.max(1, totalInBlock);
  const progressUnits = isReadyGateOpen ? withinBlockIndex : withinBlockIndex + 1;
  const gaugePercent = Math.min(100, Math.max(0, (progressUnits / safeTotal) * 100));
  const domainLabel =
    DOMAIN_AREAS.find(a => a.id === trial.mission.domain)?.label ?? trial.mission.domain;

  return (
    <aside
      aria-label="現在の課題指示"
      className="relative z-50 shrink-0 border-b border-zinc-200/90 bg-white text-zinc-950"
    >
      <div className="relative mx-auto flex min-h-[54px] max-w-[1440px] items-center justify-center px-6 py-2.5">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
          <span className="inline-flex items-center rounded-lg bg-[#1d4ed8] px-3 py-1 text-sm font-semibold text-white tabular-nums whitespace-nowrap">
            {trial.isPractice ? `練習 ${blockProgressLabel}` : `課題 ${blockProgressLabel}`}
          </span>
          {isReadyGateOpen ? (
            <p className="text-[15px] font-medium text-zinc-500">
              中央のボタンを押すと課題指示と画面が表示されます
            </p>
          ) : (
            <div
              key={trial.globalIndex}
              className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[16px] font-semibold leading-snug text-zinc-950"
            >
              <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-0.5 text-sm font-semibold text-zinc-950 whitespace-nowrap">
                {domainIcon(trial.mission.domain, 'h-4 w-4 shrink-0')}
                <span>{domainLabel}</span>
              </span>
              <span aria-hidden="true" className="text-zinc-400 font-medium select-none">
                →
              </span>
              <span>{renderHighlightedInstruction(trial.mission.shortGoal)}</span>
            </div>
          )}
        </div>

        <div className="hidden lg:flex items-center gap-2 absolute right-6 top-1/2 -translate-y-1/2 text-sm font-medium tabular-nums">
          {devMode && (
            <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-sm font-medium text-zinc-600 whitespace-nowrap">
              C: 次問 / Ctrl+Shift+X: 画面スキップ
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
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-sm font-medium text-[#1d4ed8] whitespace-nowrap">
              標準UI中
            </span>
          )}
          {canAbort && (
            <button
              type="button"
              onClick={handleReturnClick}
              className="ui-control inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-700 hover:bg-zinc-200 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>設定へ戻る</span>
            </button>
          )}
        </div>
      </div>

      {/* 下辺 3px 進捗ライン */}
      <div className="h-[3px] w-full bg-zinc-100 overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-[#1d4ed8] transition-[width] duration-200 ease-out"
          style={{ width: `${gaugePercent}%` }}
        />
      </div>

      {showHistoryNotice && (
        <div className="border-t border-zinc-200 bg-white px-5 py-1 text-center text-sm font-semibold text-[#1e3a8a]">
          操作履歴に応じて画面構成が切り替わりました．
        </div>
      )}

      {confirmExit && (
        <div className="border-t border-zinc-200 bg-white px-5 py-2.5 text-sm">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-zinc-900">実験を中断して設定画面へ戻りますか？</span>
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
                className="ui-control rounded-lg bg-zinc-100 px-3.5 py-1 font-medium text-zinc-700 hover:bg-zinc-200 whitespace-nowrap cursor-pointer"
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
