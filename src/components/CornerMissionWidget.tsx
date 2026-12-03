import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckSquare, GripHorizontal, RotateCcw } from 'lucide-react';
import type { InstructionMode, PlannedTrial, TrialRecord } from '../types/experiment';

interface CornerMissionWidgetProps {
  trial: PlannedTrial;
  record: TrialRecord;
  instructionMode: InstructionMode;
  blockProgressLabel: string;
  devMode?: boolean;
  canAbort?: boolean;
  transitionNotice?: string | null;
  onToggleCollapseCount: () => void;
  onInstructionRecheck: () => void;
  onRevertToBaseline: () => void;
  onAbortExperiment: () => void;
}

/**
 * お題テキスト内の【...】部分をハイコントラスト強調チップとして描画する
 */
function renderHighlightedInstruction(text: string): React.ReactNode {
  const parts = text.split(/(【[^】]+】)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('【') && part.endsWith('】')) {
      const inner = part.slice(1, -1);
      return (
        <span
          key={idx}
          className="mx-1 inline-block rounded bg-[#fef08a] px-2 py-0.5 font-bold text-slate-950"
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
  devMode = false,
  canAbort = false,
  transitionNotice = null,
  onRevertToBaseline,
  onAbortExperiment
}) => {
  const [confirmExit, setConfirmExit] = useState(false);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  useEffect(() => {
    setConfirmExit(false);
  }, [trial.globalIndex]);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: Math.max(-420, Math.min(420, dragRef.current.origX + dx)),
      y: Math.max(0, Math.min(720, dragRef.current.origY + dy))
    });
  };

  const handleDragEnd = () => {
    dragRef.current = null;
  };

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

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-2.5 z-[100] flex flex-col items-center px-4"
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`
      }}
    >
      <aside
        key={`mission-win-${trial.globalIndex}`}
        aria-label="現在の課題指示"
        className="animate-mission-switch pointer-events-auto w-[min(1080px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-500/80 bg-[#0f172a] text-white shadow-[0_18px_42px_rgba(15,23,42,0.38)] ring-1 ring-white/15"
      >
        {/* ウィンドウ上部のタイトルバー（ドラッグ移動可） */}
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          className="flex cursor-grab active:cursor-grabbing items-center justify-between gap-3 border-b border-slate-700/90 bg-[#1e293b] px-4 py-1.5 text-xs select-none"
        >
          <div className="flex items-center gap-2 font-semibold text-slate-200">
            <GripHorizontal className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span>課題指示ウィンドウ（ドラッグで位置調整可）</span>
            <span className="rounded bg-[#1d4ed8] px-2 py-0.5 font-bold text-white tabular-nums whitespace-nowrap">
              {trial.isPractice ? `練習 ${blockProgressLabel}` : `課題 ${blockProgressLabel}`}
            </span>
          </div>

          <div className="flex items-center gap-2 font-semibold tabular-nums">
            {devMode && (
              <span className="rounded border border-amber-400/60 bg-amber-500/20 px-2 py-0.5 text-amber-200 whitespace-nowrap">
                C: 次問 / Shift+C: 次UI
              </span>
            )}
            {trial.canRevert && !record.revertedToBaseline && (
              <button
                type="button"
                onClick={onRevertToBaseline}
                className="ui-control inline-flex items-center gap-1 rounded bg-[#1d4ed8] px-2.5 py-0.5 text-xs font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>標準UIへ</span>
              </button>
            )}
            {record.revertedToBaseline && (
              <span className="rounded bg-slate-700 px-2 py-0.5 text-sky-200 whitespace-nowrap">
                標準UI中
              </span>
            )}
            {canAbort && (
              <button
                type="button"
                onClick={handleReturnClick}
                className="ui-control inline-flex items-center gap-1 rounded border border-slate-500 bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-100 hover:bg-slate-700 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                <span>設定へ戻る</span>
              </button>
            )}
          </div>
        </div>

        {/* お題本文エリア */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5">
          <p className="text-base font-bold leading-snug text-white">
            {renderHighlightedInstruction(trial.mission.fullInstruction)}
          </p>
          {instructionMode === 'accuracy-priority' && (
            <span className="text-sm font-medium text-sky-200 whitespace-nowrap">
              確認してから保存
            </span>
          )}
        </div>

        {showHistoryNotice && (
          <div className="border-t border-slate-700 bg-slate-800/95 px-5 py-1 text-center text-sm font-semibold text-sky-200">
            操作履歴に応じて画面構成が切り替わりました．
          </div>
        )}

        {confirmExit && (
          <div className="border-t border-slate-700 bg-slate-800 px-5 py-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-white">実験を中断して設定画面へ戻りますか？</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onAbortExperiment}
                  className="ui-control rounded-md bg-[#1d4ed8] px-3.5 py-1 font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
                >
                  中断して戻る
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmExit(false)}
                  className="ui-control rounded-md border border-slate-500 bg-slate-700 px-3.5 py-1 font-medium text-white hover:bg-slate-600 whitespace-nowrap cursor-pointer"
                >
                  続ける
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>

      {transitionNotice && (
        <div
          role="status"
          aria-live="polite"
          className="animate-panel-reveal pointer-events-none mt-2.5 inline-flex items-center gap-2 rounded-xl border-2 border-[#1d4ed8] bg-white px-5 py-2.5 text-sm font-bold text-[#1e3a8a] shadow-xl whitespace-nowrap"
        >
          <CheckSquare className="h-4 w-4 text-[#1d4ed8] shrink-0" aria-hidden="true" />
          <span>{transitionNotice}</span>
        </div>
      )}
    </div>
  );
};
