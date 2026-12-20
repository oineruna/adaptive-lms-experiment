import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckSquare, Monitor, Play } from 'lucide-react';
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

function readViewportState() {
  if (typeof window === 'undefined') {
    return { width: 1440, height: 900, isTouchOnly: false };
  }
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const fine = window.matchMedia?.('(pointer: fine)').matches ?? true;
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    isTouchOnly: coarse && !fine
  };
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
  const [vp, setVp] = useState(readViewportState);

  useEffect(() => {
    const onResize = () => setVp(readViewportState());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isViewportBlocked = vp.width < 1024 || vp.isTouchOnly;
  const isViewportNarrow = !isViewportBlocked && (vp.width < 1260 || vp.height < 580);
  const canStart = agreed && !isViewportBlocked;

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canStart) return;
    onConsentAndStart(new Date().toISOString());
  };

  return (
    <div className="min-h-screen bg-[#f3f3f4] px-6 py-4 text-zinc-900 flex items-center justify-center">
      <form
        onSubmit={handleStart}
        className="animate-stage-enter w-full max-w-3xl rounded-[20px] bg-white p-7 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-4"
      >
        <div className="space-y-1.5">
          {wasResetOnReload && (
            <div
              role="alert"
              className="mb-3 rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-950"
            >
              ページが再読み込みされたため，進行中のデータはリセットされました．最初からやり直してください．
            </div>
          )}
          {isViewportBlocked && (
            <div
              role="alert"
              className="mb-3 flex items-start gap-2.5 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-950"
            >
              <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
              <div className="space-y-0.5">
                <div className="font-semibold">
                  PC の横長画面（幅 1024 px 以上）とマウスでの参加が必要です
                </div>
                <div className="text-rose-900 tabular-nums">
                  {vp.isTouchOnly
                    ? 'スマートフォン・タブレットでは参加できません．パソコンのブラウザから開いてください．'
                    : `現在のウィンドウ幅は ${vp.width} px です．ブラウザを最大化（全画面表示）すると開始ボタンが有効になります．`}
                </div>
              </div>
            </div>
          )}
          {isViewportNarrow && (
            <div
              role="status"
              className="mb-3 flex items-center gap-2.5 rounded-xl bg-blue-50/80 px-4 py-2.5 text-sm font-medium text-[#1e3a8a] tabular-nums"
            >
              <Monitor className="h-4 w-4 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
              <span>
                現在の画面サイズ（{vp.width} × {vp.height} px）では一部が狭く見える場合があります．ブラウザの最大化または拡大率 100% でご参加ください．
              </span>
            </div>
          )}
          <div className="text-sm font-medium text-zinc-500">
            研究参加のご説明および同意確認
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
            学習ポータル画面の操作性・見やすさに関する評価実験
          </h1>
        </div>

        {/* 1行統計バー */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 rounded-xl bg-[#f4f4f5] px-5 py-3 text-sm tabular-nums text-zinc-600">
          <div>
            体験する画面数
            <span className="ml-2 font-semibold text-zinc-950">{config.enabledUiIds.length} 種類</span>
          </div>
          <div>
            課題数（1画面あたり {config.trialsPerBlock} 問）
            <span className="ml-2 font-semibold text-zinc-950">
              計 {totalTrials} 問
              {config.practiceCount > 0 ? `（練習 ${config.practiceCount} 問含む）` : ''}
            </span>
          </div>
          <div>
            所要時間の目安
            <span className="ml-2 font-semibold text-zinc-950">約 {estMinutes} 分</span>
          </div>
        </div>

        {/* 説明本文 */}
        <div className="space-y-3.5 text-sm leading-[1.6] text-zinc-700">
          <section className="space-y-1.5">
            <h2 className="text-sm font-semibold text-zinc-950">1. 実験の目的と進め方</h2>
            <p>
              大学の学習ポータル（履修・課題提出・成績確認など）のさまざまな画面デザインを実際に操作していただき，操作のしやすさや見やすさを評価する実験です．最初に練習課題を行ったあと，本番課題に進みます．各画面の操作が終わるごとに簡単なアンケートに回答していただきます．
            </p>
            <p className="rounded-xl bg-amber-50/80 px-4 py-2.5 font-medium text-zinc-900">
              操作条件：本実験はマウスのみで行ってください．トラックパッド・キーボード操作やページ内検索（Ctrl+F 等）は使用しないでください．
            </p>
          </section>

          <section className="space-y-1">
            <h2 className="text-sm font-semibold text-zinc-950">2. 記録するデータとプライバシー保護</h2>
            <p>
              実験中は，各課題の操作時間・クリックやマウス移動などの画面操作ログ・アンケート回答（回答中の操作ログを含む）・画面サイズやブラウザ種別などの表示環境・別ウィンドウへ移動した回数を記録します．氏名や学籍番号などの個人を特定する情報は取得せず，匿名化された識別コードのみで管理します．収集したデータは学術研究および論文発表の目的以外には使用しません．
            </p>
          </section>

          <section className="space-y-1">
            <h2 className="text-sm font-semibold text-zinc-950">3. 任意参加と途中中断の自由</h2>
            <p>
              本実験への参加は完全に任意です．開始前・実験中を問わず，疲労や不快感を感じた場合はいつでも理由を問わず中断・辞退でき，それによる不利益は一切ありません．普段のポータル操作と同様に，落ち着いて確認しながら操作してください．
            </p>
          </section>
        </div>

        {/* 同意チェック＋開始ボタン */}
        <div className="pt-2 space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={e => setAgreed(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-[#1d4ed8] cursor-pointer"
            />
            <span className="text-sm font-semibold text-zinc-950 leading-[1.6]">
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
                className="ui-control inline-flex items-center gap-1.5 rounded-xl bg-[#f4f4f5] px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>担当者用：設定画面へ戻る</span>
              </button>
            )}

            <button
              type="submit"
              disabled={!canStart}
              className="ui-control inline-flex items-center gap-2 rounded-xl bg-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              {canStart ? (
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
