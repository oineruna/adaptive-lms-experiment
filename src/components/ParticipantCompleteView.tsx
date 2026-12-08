import React, { useState } from 'react';
import { CheckSquare, ClipboardList, Lock, RefreshCw } from 'lucide-react';
import type { UploadResult } from '../core/resultUploader';
import type { ExperimentSession } from '../types/experiment';

interface ParticipantCompleteViewProps {
  session: ExperimentSession;
  uploadResult: UploadResult;
  showResearcherLink: boolean;
  onSavePostNote: (note: string) => void;
  onRetryUpload: () => void;
  onOpenResearcherAnalytics: () => void;
}

export const ParticipantCompleteView: React.FC<ParticipantCompleteViewProps> = ({
  session,
  uploadResult,
  showResearcherLink,
  onSavePostNote,
  onRetryUpload,
  onOpenResearcherAnalytics
}) => {
  const [note, setNote] = useState<string>(session.postExperimentNote ?? '');
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const handleSaveNote = () => {
    onSavePostNote(note.trim());
    setSavedNotice(true);
  };

  const isUploading = uploadResult.state === 'uploading';
  const isError = uploadResult.state === 'error';

  return (
    <div className="min-h-screen bg-[#f4f6f9] px-6 py-8 text-slate-900 flex items-center justify-center">
      <div className="animate-stage-enter w-full max-w-2xl rounded-2xl border border-slate-300 bg-white p-8 shadow-sm space-y-6">
        <div className="space-y-2 border-b border-slate-200 pb-5">
          <div className="inline-flex items-center gap-2 rounded-md bg-blue-50 px-3 py-1 text-sm font-bold text-[#1d4ed8]">
            <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>全工程完了</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            すべての課題とアンケートが完了しました
          </h1>
          <p className="text-base leading-relaxed text-slate-700">
            長時間のご協力，誠にありがとうございました．
          </p>
        </div>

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
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                <div className="text-slate-500">一番好きだった画面</div>
                <div className="font-bold text-[#1d4ed8]">
                  画面 {session.uiOrder.indexOf(session.finalPreference.favoriteUiId) + 1}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                <div className="text-slate-500">一番使いやすかった画面</div>
                <div className="font-bold text-[#0f766e]">
                  画面 {session.uiOrder.indexOf(session.finalPreference.easiestUiId) + 1}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                <div className="text-slate-500">一番使いにくかった画面</div>
                <div className="font-bold text-rose-700">
                  画面 {session.uiOrder.indexOf(session.finalPreference.hardestUiId) + 1}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-[#fafbfc] p-5">
          <label htmlFor="post-exp-note" className="block text-sm font-bold text-slate-950">
            追記したい感想・気づいた点があれば（任意）
          </label>
          <textarea
            id="post-exp-note"
            rows={3}
            value={note}
            onChange={e => {
              setNote(e.target.value);
              setSavedNotice(false);
            }}
            placeholder="例：一覧と詳細が同時に見られる画面がやりやすかった，一覧表の形式が速かった，など"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1d4ed8] focus:outline-none"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-slate-600">
              {savedNotice
                ? '感想を送信・記録しました．'
                : '記入後に「感想を送信する」を押してください（未記入でもそのまま終了できます）．'}
            </span>
            <button
              type="button"
              disabled={isUploading}
              onClick={handleSaveNote}
              className="ui-control rounded-lg bg-[#1d4ed8] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-45 whitespace-nowrap cursor-pointer"
            >
              感想を送信する
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-medium text-slate-700">
          {uploadResult.state === 'uploaded'
            ? '追加の操作は不要です．このままブラウザのタブを閉じて終了してください．'
            : '記録処理が完了しました．実験担当者の案内に従って終了してください．'}
        </div>

        {showResearcherLink && (
          <div className="flex justify-end border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => {
                if (note.trim() && note.trim() !== (session.postExperimentNote ?? '')) {
                  onSavePostNote(note.trim());
                }
                onOpenResearcherAnalytics();
              }}
              className="ui-control inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              <Lock className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>実験担当者用：結果・CSV/JSON 出力画面を開く</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
