import React, { useState } from 'react';
import { ArrowLeft, CheckSquare, FileText, Play } from 'lucide-react';
import type { ExperimentConfig } from '../types/experiment';

interface ConsentGateProps {
  config: ExperimentConfig;
  totalTrials: number;
  estMinutes: number;
  showAdminBack?: boolean;
  wasResetOnReload?: boolean;
  onConsentAndStart: (consentedAtIso: string) => void;
  onBackToWorkbench: () => void;
}

export const ConsentGate: React.FC<ConsentGateProps> = ({
  config,
  totalTrials,
  estMinutes,
  showAdminBack = false,
  wasResetOnReload = false,
  onConsentAndStart,
  onBackToWorkbench
}) => {
  const [agreed, setAgreed] = useState(false);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) return;
    onConsentAndStart(new Date().toISOString());
  };

  return (
    <div className="min-h-screen bg-[#f5f6f8] px-6 py-4 text-slate-900 flex items-center justify-center">
      <form
        onSubmit={handleStart}
        className="animate-stage-enter w-full max-w-3xl rounded-xl border border-slate-300 bg-white p-5 shadow-xs"
      >
        <div className="border-b border-slate-200 pb-3">
          {wasResetOnReload && (
            <div
              role="alert"
              className="mb-2.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-950"
            >
              ページが再読み込みされたため，進行中のデータはリセットされました．最初からやり直してください．
            </div>
          )}
          <div className="inline-flex items-center gap-2 text-sm font-medium text-[#1d4ed8]">
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>研究参加のご説明および同意確認</span>
          </div>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
            学習ポータル画面の操作性・見やすさに関する評価実験
          </h1>
        </div>

        {/* 1行統計バー（KPI 3枚カード枠を廃止） */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-slate-200 py-3 text-sm tabular-nums text-slate-600">
          <div>
            体験する画面数{' '}
            <span className="ml-1 font-semibold text-slate-950">{config.enabledUiIds.length} 種類</span>
          </div>
          <div>
            課題数（1画面あたり {config.trialsPerBlock} 問）{' '}
            <span className="ml-1 font-semibold text-slate-950">
              計 {totalTrials} 問
              {config.practiceCount > 0 ? `（練習 ${config.practiceCount} 問含む）` : ''}
            </span>
          </div>
          <div>
            所要時間の目安{' '}
            <span className="ml-1 font-semibold text-slate-950">約 {estMinutes} 分</span>
          </div>
        </div>

        {/* 説明本文（内枠カードを廃止し，1px区切り線＋行間1.6へ） */}
        <div className="divide-y divide-slate-200 text-sm leading-relaxed text-slate-700">
          <section className="py-3 space-y-1.5">
            <h2 className="text-sm font-semibold text-slate-950">1. 実験の目的と進め方（マウス専用）</h2>
            <p>
              大学の学習ポータル（履修・課題提出・成績確認など）のさまざまな画面デザインを実際に操作していただき，操作のしやすさや見やすさを評価する実験です．最初に練習課題を行ったあと，本番課題に進みます．各画面の操作が終わるごとに簡単なアンケートに回答していただきます．
            </p>
            <p className="border-l-2 border-[#b45309] pl-3 font-medium text-slate-900">
              操作条件：本実験はマウスのみで行ってください．トラックパッド・キーボード操作やページ内検索（Ctrl+F 等）は使用しないでください．
            </p>
          </section>

          <section className="py-3 space-y-1.5">
            <h2 className="text-sm font-semibold text-slate-950">2. 記録するデータとプライバシー保護</h2>
            <p>
              実験中は，各課題の操作時間・クリックやマウス移動などの画面操作ログ・アンケート回答を記録します．氏名や学籍番号などの個人を特定する情報は取得せず，匿名化された識別コードのみで管理します．収集したデータは学術研究および論文発表の目的以外には使用しません．
            </p>
          </section>

          <section className="py-3 space-y-1.5">
            <h2 className="text-sm font-semibold text-slate-950">3. 任意参加と途中中断の自由</h2>
            <p>
              本実験への参加は完全に任意です．開始前・実験中を問わず，疲労や不快感を感じた場合はいつでも理由を問わず中断・辞退でき，それによる不利益は一切ありません．普段のポータル操作と同様に，落ち着いて確認しながら操作してください．
            </p>
          </section>
        </div>

        {/* 同意チェック＋開始ボタン（青枠カード廃止） */}
        <div className="border-t border-slate-200 pt-3 space-y-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={e => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#1d4ed8] cursor-pointer"
            />
            <span className="text-sm font-semibold text-slate-950 leading-relaxed">
              上記の説明内容を理解し，本実験への参加および匿名化された操作ログ・アンケート回答の研究利用に同意します．
            </span>
          </label>

          <div
            className={`flex flex-wrap items-center gap-3 ${
              showAdminBack ? 'justify-between' : 'justify-end'
            }`}
          >
            {showAdminBack && (
              <button
                type="button"
                onClick={onBackToWorkbench}
                className="ui-control inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>担当者用：設定画面へ戻る</span>
              </button>
            )}

            <button
              type="submit"
              disabled={!agreed}
              className="ui-control inline-flex items-center gap-2 rounded-md bg-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              {agreed ? (
                <Play className="h-4 w-4" aria-hidden="true" />
              ) : (
                <CheckSquare className="h-4 w-4" aria-hidden="true" />
              )}
              <span>同意して実験を開始する</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
