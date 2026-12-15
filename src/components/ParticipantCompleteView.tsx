import React from 'react';
import { CheckSquare, Download, Lock, RefreshCw } from 'lucide-react';
import type { UploadResult } from '../core/resultUploader';
import { buildCanonicalSessionExport } from '../core/sessionEngine';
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
 * 実験完了モーダルウィンドウ（別ページ遷移せず最終アンケートの上に中央表示）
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

  const handleDownloadBackup = () => {
    const payload = buildCanonicalSessionExport(session);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.config.participantId}_backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="実験完了ウィンドウ"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-6 text-zinc-900"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-[0_20px_50px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.06] space-y-6">
        <div className="space-y-1.5">
          <div className="text-sm font-medium text-[#1d4ed8]">
            {alreadySubmittedLock ? '送信済み（再回答ロック中）' : '全工程完了'}
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
            すべての課題とアンケートが完了しました
          </h1>
          <p className="text-sm leading-[1.65] text-zinc-600">
            ご協力いただき，誠にありがとうございました．
          </p>
        </div>

        <div
          role="status"
          aria-live="polite"
          className={`flex flex-wrap items-center justify-between gap-4 rounded-xl px-4 py-3.5 text-sm ${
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

        {session.finalPreference && (
          <div className="space-y-3 text-sm">
            <div className="font-semibold text-zinc-950">最終比較アンケートの記録内容</div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 tabular-nums">
              <div className="rounded-xl bg-[#f4f4f5] px-3.5 py-3">
                <div className="text-zinc-500">一番好き</div>
                <div className="mt-1 text-base font-semibold text-[#1d4ed8]">
                  画面 {session.uiOrder.indexOf(session.finalPreference.favoriteUiId) + 1}
                </div>
              </div>
              {session.finalPreference.fastestUiId && (
                <div className="rounded-xl bg-[#f4f4f5] px-3.5 py-3">
                  <div className="text-zinc-500">一番速い</div>
                  <div className="mt-1 text-base font-semibold text-[#b45309]">
                    画面 {session.uiOrder.indexOf(session.finalPreference.fastestUiId) + 1}
                  </div>
                </div>
              )}
              <div className="rounded-xl bg-[#f4f4f5] px-3.5 py-3">
                <div className="text-zinc-500">操作しやすい</div>
                <div className="mt-1 text-base font-semibold text-[#0f766e]">
                  画面 {session.uiOrder.indexOf(session.finalPreference.easiestUiId) + 1}
                </div>
              </div>
              <div className="rounded-xl bg-[#f4f4f5] px-3.5 py-3">
                <div className="text-zinc-500">使いにくい</div>
                <div className="mt-1 text-base font-semibold text-rose-700">
                  画面 {session.uiOrder.indexOf(session.finalPreference.hardestUiId) + 1}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2 text-sm text-zinc-600 leading-relaxed">
          <div className="flex items-center justify-between rounded-xl bg-[#f4f4f5] px-4 py-2.5 tabular-nums">
            <span className="font-medium text-zinc-700">受付番号（完了確認用）</span>
            <span className="font-ui-mono text-base font-semibold tracking-wider text-zinc-950">
              {session.config.participantId}
            </span>
          </div>
          <p className="text-zinc-500">
            送信が完了していれば，このままブラウザのタブを閉じて終了していただいて問題ありません．
          </p>
        </div>

        {showResearcherLink && (
          <div className="border-t border-zinc-100 pt-4 flex justify-end">
            <button
              type="button"
              onClick={onOpenResearcherAnalytics}
              className="ui-control inline-flex items-center gap-1.5 rounded-lg bg-[#f4f4f5] px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>担当者用：分析ダッシュボードを開く</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
