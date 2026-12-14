import React from 'react';
import { CheckSquare, ClipboardList, Download, Lock, RefreshCw } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-6 text-slate-900"
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-300 bg-white p-6 shadow-[0_20px_50px_rgba(15,23,42,0.22)]">
        <div className="space-y-1.5 border-b border-slate-200 pb-4">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1d4ed8]">
            <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{alreadySubmittedLock ? '送信済み（再回答ロック中）' : '全工程完了'}</span>
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-950">
            すべての課題とアンケートが完了しました
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            ご協力いただき，誠にありがとうございました．
          </p>
        </div>

        <div className="divide-y divide-slate-200">
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm"
          >
            <div
              className={`flex items-center gap-2.5 font-medium ${
                isError ? 'text-rose-900' : 'text-slate-900'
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
                  className="ui-control inline-flex items-center gap-1.5 rounded-md border border-rose-400 bg-white px-4 py-1.5 text-sm font-semibold text-rose-900 hover:bg-rose-50 whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>再送信</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="ui-control inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>結果 JSON を保存</span>
                </button>
              </div>
            )}
          </div>

          {session.finalPreference && (
            <div className="py-4 space-y-2 text-sm">
              <div className="font-semibold text-slate-950">最終比較アンケートの記録内容</div>
              <div className="grid grid-cols-2 gap-4 pt-1 sm:grid-cols-4 tabular-nums">
                <div>
                  <div className="text-slate-500">一番好きだった画面</div>
                  <div className="mt-1 text-base font-semibold text-[#1d4ed8]">
                    画面 {session.uiOrder.indexOf(session.finalPreference.favoriteUiId) + 1}
                  </div>
                </div>
                {session.finalPreference.fastestUiId && (
                  <div>
                    <div className="text-slate-500">一番速く終わった画面</div>
                    <div className="mt-1 text-base font-semibold text-[#b45309]">
                      画面 {session.uiOrder.indexOf(session.finalPreference.fastestUiId) + 1}
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-slate-500">一番使いやすかった画面</div>
                  <div className="mt-1 text-base font-semibold text-[#0f766e]">
                    画面 {session.uiOrder.indexOf(session.finalPreference.easiestUiId) + 1}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">一番使いにくかった画面</div>
                  <div className="mt-1 text-base font-semibold text-slate-800">
                    画面 {session.uiOrder.indexOf(session.finalPreference.hardestUiId) + 1}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
              <span>
                {isError
                  ? '送信エラーが解消しない場合は，上のボタンから結果 JSON を保存して実験担当者へお渡しください．'
                  : '回答は正常に記録されました．このままブラウザのタブを閉じて終了してください．'}
              </span>
              <span className="font-ui-mono rounded bg-slate-100 px-2.5 py-0.5 text-sm font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                受付番号：{session.config.participantId}
              </span>
            </div>

            {showResearcherLink && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onOpenResearcherAnalytics}
                  className="ui-control inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                >
                  <Lock className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>実験担当者用：集計・JSON 出力画面を開く</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
