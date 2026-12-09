import React, { useState } from 'react';
import { CheckSquare, ClipboardList, Lock, RefreshCw } from 'lucide-react';
import type { UploadResult } from '../core/resultUploader';
import type { ExperimentSession } from '../types/experiment';

interface ParticipantCompleteViewProps {
  session: ExperimentSession;
  uploadResult: UploadResult;
  showResearcherLink: boolean;
  alreadySubmittedLock?: boolean;
  onSavePostNote: (note: string) => void;
  onRetryUpload: () => void;
  onOpenResearcherAnalytics: () => void;
}

export const ParticipantCompleteView: React.FC<ParticipantCompleteViewProps> = ({
  session,
  uploadResult,
  showResearcherLink,
  alreadySubmittedLock = false,
  onSavePostNote,
  onRetryUpload,
  onOpenResearcherAnalytics
}) => {
  const [note, setNote] = useState<string>(session.postExperimentNote ?? '');
  const [noteSubmitted, setNoteSubmitted] = useState<boolean>(
    alreadySubmittedLock || Boolean(session.postExperimentNote?.trim())
  );

  const handleSaveNote = () => {
    if (noteSubmitted || !note.trim()) return;
    setNoteSubmitted(true);
    onSavePostNote(note.trim());
  };

  const isUploading = uploadResult.state === 'uploading';
  const isError = uploadResult.state === 'error';

  return (
    <div className="min-h-screen bg-[#f4f6f9] px-6 py-8 text-slate-900 flex items-center justify-center">
      <div className="animate-stage-enter w-full max-w-2xl overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
        <div className="border-b border-blue-200 bg-[#eef4ff] px-8 py-5 space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-md bg-[#1d4ed8] px-3 py-1 text-sm font-bold text-white">
            <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{alreadySubmittedLock ? '送信済み（再回答ロック中）' : '全工程完了'}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            すべての課題とアンケートが完了しました
          </h1>
          <p className="text-base leading-relaxed text-slate-700">
            長時間のご協力，誠にありがとうございました．
          </p>
        </div>

        <div className="p-8 space-y-5">
          <div
            role="status"
            aria-live="polite"
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-4 text-sm font-semibold ${
              isError
                ? 'border-rose-300 bg-rose-50 text-rose-950'
                : 'border-blue-200 bg-blue-50/70 text-blue-950'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CheckSquare
                className={`h-5 w-5 shrink-0 ${
                  isError ? 'text-rose-700' : 'text-[#1d4ed8]'
                }`}
                aria-hidden="true"
              />
              <span>{uploadResult.message}</span>
            </div>
            {isError && (
              <button
                type="button"
                onClick={onRetryUpload}
                className="ui-control inline-flex items-center gap-1.5 rounded-lg border border-rose-400 bg-white px-3 py-1.5 text-sm font-semibold text-rose-950 hover:bg-rose-100 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>再送信</span>
              </button>
            )}
          </div>

          {session.finalPreference && (
            <div className="rounded-xl border border-slate-200 bg-[#fafbfc] p-4 space-y-2 text-sm">
              <div className="font-bold text-slate-900">最終比較アンケートの記録内容</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="rounded-lg border border-blue-200 bg-white px-3 py-2">
                  <div className="text-slate-500">一番好きだった画面</div>
                  <div className="font-bold text-[#1d4ed8]">
                    画面 {session.uiOrder.indexOf(session.finalPreference.favoriteUiId) + 1}
                  </div>
                </div>
                <div className="rounded-lg border border-blue-200 bg-white px-3 py-2">
                  <div className="text-slate-500">一番使いやすかった画面</div>
                  <div className="font-bold text-[#1e40af]">
                    画面 {session.uiOrder.indexOf(session.finalPreference.easiestUiId) + 1}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <div className="text-slate-500">一番使いにくかった画面</div>
                  <div className="font-bold text-slate-800">
                    画面 {session.uiOrder.indexOf(session.finalPreference.hardestUiId) + 1}
                  </div>
                </div>
              </div>
            </div>
          )}

          {!alreadySubmittedLock && (
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-[#fafbfc] p-5">
              <label htmlFor="post-exp-note" className="block text-sm font-bold text-slate-950">
                追記したい感想があれば（任意・1回のみ送信可能）
              </label>
              <textarea
                id="post-exp-note"
                rows={3}
                disabled={noteSubmitted || isUploading}
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="例：一覧と詳細が同時に見られる画面がやりやすかった，など"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1d4ed8] focus:outline-none disabled:bg-slate-100 disabled:text-slate-600"
              />
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-600">
                  {noteSubmitted
                    ? '感想は記録済みです（重複防止のため再送信はできません）．'
                    : '未記入のまま終了しても問題ありません．'}
                </span>
                <button
                  type="button"
                  disabled={noteSubmitted || isUploading || !note.trim()}
                  onClick={handleSaveNote}
                  className="ui-control rounded-lg bg-[#1d4ed8] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  {noteSubmitted ? '送信済み' : '感想を送信する'}
                </button>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-medium text-slate-700">
            重複送信を防ぐため，このブラウザからの回答受付は完了ロックされています．このままタブを閉じて終了してください．
          </div>

          {showResearcherLink && (
            <div className="flex justify-end border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={onOpenResearcherAnalytics}
                className="ui-control inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              >
                <Lock className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>実験担当者用：結果・CSV/JSON 出力画面を開く</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
