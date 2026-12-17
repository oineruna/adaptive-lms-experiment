import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckSquare, Download, Lock, RefreshCw, X } from 'lucide-react';
import type { UploadResult } from '../core/resultUploader';
import { buildCanonicalSessionExport } from '../core/sessionEngine';
import { UI_CATALOG_MAP } from '../data/uiCatalog';
import type { ExperimentSession } from '../types/experiment';

interface ParticipantCompleteViewProps {
  session: ExperimentSession;
  uploadResult: UploadResult;
  showResearcherLink: boolean;
  alreadySubmittedLock?: boolean;
  onRetryUpload: () => void;
  onOpenResearcherAnalytics: () => void;
}

/**
 * 実験完了モーダルウィンドウ（事後アンケート提出後にのみ被験者向け簡潔サマリーを表示）
 */
export const ParticipantCompleteView: React.FC<ParticipantCompleteViewProps> = ({
  session,
  uploadResult,
  showResearcherLink,
  alreadySubmittedLock = false,
  onRetryUpload,
  onOpenResearcherAnalytics
}) => {
  const isError = uploadResult.state === 'error';
  const [closeBlocked, setCloseBlocked] = useState<boolean>(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleCloseTab = () => {
    setCloseBlocked(false);
    try {
      window.close();
    } catch {
      // ignore and rely on fallback notice below
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      if (!window.closed) {
        setCloseBlocked(true);
      }
    }, 150);
  };

  const performanceSummary = useMemo(() => {
    const mainTrials = session.trialRecords.filter(
      r => !r.isPractice && !r.isDebugSkipped && typeof r.totalMs === 'number' && r.totalMs > 0
    );
    if (mainTrials.length === 0) return null;

    const avgMs =
      mainTrials.reduce((acc, r) => acc + (r.totalMs ?? 0), 0) / mainTrials.length;
    const zeroErrorCount = mainTrials.filter(
      r => r.wrongItemSubmits === 0 && r.wrongOptionSubmits === 0
    ).length;
    const accuracyPct = Math.round((zeroErrorCount / mainTrials.length) * 100);

    // 画面ごとの平均所要時間から実測最速画面を算出
    const perUi = new Map<string, number[]>();
    for (const r of mainTrials) {
      const list = perUi.get(r.targetUiId) ?? [];
      list.push(r.totalMs ?? 0);
      perUi.set(r.targetUiId, list);
    }
    let fastestUiId: string | null = null;
    let fastestMeanMs = Infinity;
    for (const [uiId, vals] of perUi.entries()) {
      const m = vals.reduce((a, b) => a + b, 0) / vals.length;
      if (m < fastestMeanMs) {
        fastestMeanMs = m;
        fastestUiId = uiId;
      }
    }
    const fastestScreenNum = fastestUiId
      ? session.uiOrder.indexOf(fastestUiId as ExperimentSession['uiOrder'][number]) + 1
      : null;
    const fastestBrand = fastestUiId
      ? UI_CATALOG_MAP[fastestUiId as ExperimentSession['uiOrder'][number]]?.brandTitle ?? ''
      : '';

    return {
      avgSec: (avgMs / 1000).toFixed(1),
      accuracyPct,
      fastestScreenNum,
      fastestBrand,
      fastestSec: Number.isFinite(fastestMeanMs) ? (fastestMeanMs / 1000).toFixed(1) : null
    };
  }, [session.trialRecords, session.uiOrder]);

  const handleDownloadBackup = () => {
    const payload = buildCanonicalSessionExport(session);
    const prefix = payload.is_debug_skipped ? 'debug_skip_' : '';
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${prefix}${session.config.participantId}_backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="実験完了ウィンドウ"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-6 text-zinc-900 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-[20px] bg-white p-7 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.06] space-y-5">
        <div className="space-y-1.5">
          <div className="text-sm font-medium text-[#1d4ed8]">
            {alreadySubmittedLock ? '送信済み（再回答ロック中）' : '全工程完了'}
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
            すべての課題とアンケートが完了しました
          </h1>
          <p className="text-sm leading-[1.65] text-zinc-600">
            ご協力ありがとうございました．送信完了後はこのままタブを閉じて終了できます．
          </p>
        </div>

        <div
          role="status"
          aria-live="polite"
          className={`flex flex-wrap items-center justify-between gap-4 rounded-xl px-4 py-3 text-sm ${
            isError ? 'bg-rose-50' : 'bg-[#f4f4f5]'
          }`}
        >
          <div
            className={`flex items-center gap-2.5 font-medium ${
              isError ? 'text-rose-900' : 'text-zinc-900'
            }`}
          >
            <CheckSquare
              className={`h-4 w-4 shrink-0 ${isError ? 'text-rose-700' : 'text-[#1d4ed8]'}`}
              aria-hidden="true"
            />
            <span>{uploadResult.message}</span>
          </div>
          {isError && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRetryUpload}
                className="ui-control inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-sm font-semibold text-rose-900 hover:bg-rose-100 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>再送信</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="ui-control inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>結果 JSON を保存</span>
              </button>
            </div>
          )}
        </div>

        {/* 事後アンケート完了後のみ表示する被験者向け簡潔サマリー */}
        {performanceSummary && (
          <div className="space-y-2.5 text-sm">
            <div className="font-semibold text-zinc-950">あなたの操作結果サマリー</div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 tabular-nums">
              <div className="rounded-xl bg-[#f4f4f5] px-4 py-3">
                <div className="text-zinc-500">一番速く終わった画面</div>
                <div className="mt-1 text-base font-semibold text-zinc-950">
                  {performanceSummary.fastestScreenNum
                    ? `画面 ${performanceSummary.fastestScreenNum}`
                    : '―'}
                  {performanceSummary.fastestBrand && (
                    <span className="ml-1.5 text-sm font-medium text-zinc-600">
                      {performanceSummary.fastestBrand}
                    </span>
                  )}
                </div>
                {performanceSummary.fastestSec && (
                  <div className="mt-0.5 text-sm text-zinc-500">
                    平均 {performanceSummary.fastestSec} 秒
                  </div>
                )}
              </div>
              <div className="rounded-xl bg-[#f4f4f5] px-4 py-3">
                <div className="text-zinc-500">全課題の平均時間</div>
                <div className="mt-1 text-base font-semibold text-zinc-950">
                  {performanceSummary.avgSec} 秒
                </div>
              </div>
              <div className="rounded-xl bg-[#f4f4f5] px-4 py-3">
                <div className="text-zinc-500">初回正答率</div>
                <div className="mt-1 text-base font-semibold text-zinc-950">
                  {performanceSummary.accuracyPct}%
                </div>
              </div>
            </div>
          </div>
        )}

        {session.finalPreference && (
          <div className="space-y-2.5 text-sm">
            <div className="font-semibold text-zinc-950">アンケートで選んだ画面</div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 tabular-nums">
              <div className="rounded-xl bg-[#f4f4f5] px-3.5 py-2.5">
                <div className="text-zinc-500">一番好き</div>
                <div className="mt-0.5 text-base font-semibold text-zinc-950">
                  画面 {session.uiOrder.indexOf(session.finalPreference.favoriteUiId) + 1}
                </div>
              </div>
              {session.finalPreference.fastestUiId && (
                <div className="rounded-xl bg-[#f4f4f5] px-3.5 py-2.5">
                  <div className="text-zinc-500">一番速い（体感）</div>
                  <div className="mt-0.5 text-base font-semibold text-zinc-950">
                    画面 {session.uiOrder.indexOf(session.finalPreference.fastestUiId) + 1}
                  </div>
                </div>
              )}
              <div className="rounded-xl bg-[#f4f4f5] px-3.5 py-2.5">
                <div className="text-zinc-500">操作しやすい</div>
                <div className="mt-0.5 text-base font-semibold text-zinc-950">
                  画面 {session.uiOrder.indexOf(session.finalPreference.easiestUiId) + 1}
                </div>
              </div>
              <div className="rounded-xl bg-[#f4f4f5] px-3.5 py-2.5">
                <div className="text-zinc-500">使いにくい</div>
                <div className="mt-0.5 text-base font-semibold text-zinc-950">
                  画面 {session.uiOrder.indexOf(session.finalPreference.hardestUiId) + 1}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl bg-[#f4f4f5] px-4 py-3 text-sm tabular-nums">
          <span className="font-medium text-zinc-600">受付番号（完了確認用）</span>
          <span className="font-ui-mono text-base font-semibold tracking-wider text-zinc-950">
            {session.config.participantId}
          </span>
        </div>

        <div className="pt-1 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {showResearcherLink ? (
              <button
                type="button"
                onClick={onOpenResearcherAnalytics}
                className="ui-control inline-flex items-center gap-1.5 rounded-xl bg-[#f4f4f5] px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>担当者用：分析ダッシュボードを開く</span>
              </button>
            ) : (
              <span aria-hidden="true" />
            )}
            <button
              type="button"
              onClick={handleCloseTab}
              className="ui-control inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>タブを閉じる</span>
            </button>
          </div>
          {closeBlocked && (
            <p
              role="status"
              data-testid="close-tab-fallback"
              className="text-sm text-zinc-600 text-right leading-relaxed"
            >
              ブラウザの仕様により自動で閉じられませんでした．
              <br className="hidden sm:inline" />
              タブ右上の「×」または <span className="whitespace-nowrap">Ctrl+W（Mac は Cmd+W）</span> で閉じてください．
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
