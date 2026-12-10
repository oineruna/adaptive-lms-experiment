import React from 'react';
import { ClipboardList, Download, RotateCcw } from 'lucide-react';
import type { UploadResult } from '../core/resultUploader';
import {
  computeSummaryMetrics,
  exportEvaluationsCsv,
  exportTrialsCsv
} from '../core/sessionEngine';
import { UI_CATALOG_MAP } from '../data/uiCatalog';
import type { ExperimentSession } from '../types/experiment';

interface AnalyticsViewProps {
  session: ExperimentSession;
  uploadResult?: UploadResult;
  onReturnWorkbench: () => void;
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  session,
  uploadResult,
  onReturnWorkbench
}) => {
  const summaries = computeSummaryMetrics(session);
  const plottable = summaries
    .map(s => ({
      ...s,
      plotMs: s.pureAdaptedMeanMs ?? s.meanTotalMs
    }))
    .filter(s => s.plotMs !== null && s.meanSubjective !== null);
  const times = plottable.map(p => p.plotMs as number);

  const minMs =
    times.length === 1
      ? 0
      : times.length > 1
        ? Math.max(0, Math.floor(Math.min(...times) * 0.85))
        : 1000;
  const maxMs =
    times.length === 1
      ? Math.max(Math.ceil(times[0] * 1.25), 5000)
      : times.length > 1
        ? Math.ceil(Math.max(...times) * 1.12)
        : 10000;
  const midMs = Math.round((minMs + maxMs) / 2);

  return (
    <div className="min-h-screen bg-[#f4f6f9] px-6 py-8 text-slate-900">
      <div className="mx-auto max-w-6xl space-y-6 animate-stage-enter">
        <header className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1d4ed8] tabular-nums">
              <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                参加者ID：{session.config.participantId} ／ 方式：
                {session.config.triggerMode === 'history-triggered' ? '履歴切替' : '静的比較'} ／ 教示：
                {(session.config.instructionMode ?? 'accuracy-priority') === 'accuracy-priority'
                  ? '誤操作防止・正確性重視'
                  : '標準ペース'}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              セッション完了・客観動作指標 × 主観評価サマリー
            </h1>
            <p className="text-sm text-slate-600">
              各UIの完了時間・初動停止・クリック数・移動距離・DOM差分・主観評価・最終選好を CSV／JSON で出力できます．
            </p>
            {session.finalPreference && (
              <div className="pt-1 flex flex-wrap gap-2 text-sm">
                <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-semibold text-[#1d4ed8]">
                  最選好：{session.finalPreference.favoriteUiId.toUpperCase()}（{UI_CATALOG_MAP[session.finalPreference.favoriteUiId]?.shortLabel}）
                </span>
                <span className="rounded-md border border-teal-200 bg-teal-50 px-2.5 py-0.5 font-semibold text-[#0f766e]">
                  最操作性：{session.finalPreference.easiestUiId.toUpperCase()}（{UI_CATALOG_MAP[session.finalPreference.easiestUiId]?.shortLabel}）
                </span>
                <span className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-semibold text-rose-700">
                  最苦手：{session.finalPreference.hardestUiId.toUpperCase()}（{UI_CATALOG_MAP[session.finalPreference.hardestUiId]?.shortLabel}）
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `${session.config.participantId}_trials.csv`,
                  exportTrialsCsv(session),
                  'text/csv;charset=utf-8'
                )
              }
              className="ui-control inline-flex items-center gap-2 rounded-lg bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>試行ログ CSV</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `${session.config.participantId}_evaluations.csv`,
                  exportEvaluationsCsv(session),
                  'text/csv;charset=utf-8'
                )
              }
              className="ui-control inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>主観評価 CSV</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `${session.config.participantId}_session.json`,
                  JSON.stringify(session, null, 2),
                  'application/json'
                )
              }
              className="ui-control inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>全体 JSON</span>
            </button>
            <button
              type="button"
              onClick={onReturnWorkbench}
              className="ui-control inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>設定画面へ戻る</span>
            </button>
          </div>
        </header>

        {plottable.length > 0 && (
          <section className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-950">
                主観平均点 × 純適応UI完了時間（ms）4象限プロット
              </h2>
              <span className="text-sm text-slate-600">
                左上＝高速かつ違和感なし ／ 左下＝速いが主観悪化（乖離領域） ／ 橙点＝標準UI復帰あり ／ 青点＝維持
              </span>
            </div>

            <div className="overflow-x-auto">
              <svg viewBox="0 0 880 350" className="w-full rounded-xl border border-slate-200 bg-[#fafbfc]">
                <line x1="75" y1="30" x2="75" y2="285" stroke="#475569" strokeWidth="1.5" />
                <line x1="75" y1="285" x2="845" y2="285" stroke="#475569" strokeWidth="1.5" />
                <line x1="75" y1="158" x2="845" y2="158" stroke="#cbd5e1" strokeDasharray="4 4" />
                <line x1="460" y1="30" x2="460" y2="285" stroke="#cbd5e1" strokeDasharray="4 4" />

                <text x="90" y="48" fontSize="14" fill="#334155">理想（高速・好感）</text>
                <text x="832" y="48" fontSize="14" fill="#334155" textAnchor="end">低速・好感</text>
                <text x="90" y="272" fontSize="14" fill="#334155">乖離（高速・違和感大）</text>
                <text x="832" y="272" fontSize="14" fill="#334155" textAnchor="end">低速・低評価</text>

                <text x="16" y="42" fontSize="14" fill="#334155">5.0点</text>
                <text x="16" y="163" fontSize="14" fill="#334155">3.0点</text>
                <text x="16" y="285" fontSize="14" fill="#334155">1.0点</text>

                <text x="75" y="308" fontSize="14" fill="#334155" textAnchor="start">
                  {Math.round(minMs)} ms
                </text>
                <text x="460" y="308" fontSize="14" fill="#334155" textAnchor="middle">
                  {midMs} ms
                </text>
                <text x="845" y="308" fontSize="14" fill="#334155" textAnchor="end">
                  {Math.round(maxMs)} ms
                </text>
                <text x="460" y="336" fontSize="14" fill="#0f172a" fontWeight="bold" textAnchor="middle">
                  適応UI純平均完了時間（左ほど高速・U00事前試行を除く）
                </text>

                {plottable.map((row, idx) => {
                  const xNorm =
                    maxMs > minMs ? ((row.plotMs as number) - minMs) / (maxMs - minMs) : 0.5;
                  const cx = 100 + Math.min(1, Math.max(0, xNorm)) * 710;
                  const cy = 275 - (((row.meanSubjective as number) - 1) / 4) * 235;
                  const spec = UI_CATALOG_MAP[row.uiId];
                  const nearPrev = plottable.slice(0, idx).some(prev => {
                    const pxNorm =
                      maxMs > minMs ? ((prev.plotMs as number) - minMs) / (maxMs - minMs) : 0.5;
                    const pcx = 100 + Math.min(1, Math.max(0, pxNorm)) * 710;
                    const pcy = 275 - (((prev.meanSubjective as number) - 1) / 4) * 235;
                    return Math.abs(cx - pcx) < 120 && Math.abs(cy - pcy) < 28;
                  });
                  const labelDy = nearPrev ? 22 : cy < 70 ? 22 : -14;
                  const textAnchor = xNorm > 0.78 ? 'end' : xNorm < 0.22 ? 'start' : 'middle';
                  return (
                    <g key={row.uiId}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={row.reverted ? 8 : 7}
                        fill={row.reverted ? '#d97706' : '#1d4ed8'}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={cx}
                        y={cy + labelDy}
                        fontSize="13.5"
                        fill="#0f172a"
                        fontWeight="600"
                        textAnchor={textAnchor}
                      >
                        {spec.shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-lg font-bold text-slate-950">
              UI別の純適応成績・切替直後ショック・対U00時間差・Revert・主観集計
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm tabular-nums">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-800">
                <tr>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">UI名</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">純平均時間</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">初動停止</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">クリック / 移動距離</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">切替直後 / 定着</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">対U00時間差</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">Z外れ遅延</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">誤操作 / 見返し</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">標準復帰</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">主観平均</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">乖離区分</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {summaries.map(row => {
                  const spec = UI_CATALOG_MAP[row.uiId];
                  const shownMs = row.pureAdaptedMeanMs ?? row.meanTotalMs;
                  return (
                    <tr key={row.uiId} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-bold text-slate-950 whitespace-nowrap">{spec.name}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                        {shownMs !== null ? `${shownMs} ms` : '―'}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {row.meanFirstActionMs !== null ? `${row.meanFirstActionMs} ms` : '―'}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {row.meanMouseClicks !== null
                          ? `${row.meanMouseClicks}回 / ${row.meanMouseDistancePx ?? 0}px`
                          : '―'}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {row.transitionTrialMs !== null || row.settledMeanMs !== null
                          ? `${row.transitionTrialMs !== null ? `${row.transitionTrialMs}` : '―'} → ${
                              row.settledMeanMs !== null ? `${row.settledMeanMs} ms` : '―'
                            }`
                          : row.preTriggerMeanMs !== null && row.postTriggerMeanMs !== null
                            ? `${row.preTriggerMeanMs} → ${row.postTriggerMeanMs} ms`
                            : '―'}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {row.deltaVsU00Ms !== null
                          ? `${row.deltaVsU00Ms >= 0 ? '+' : ''}${row.deltaVsU00Ms} ms`
                          : '―'}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {row.missPenaltyMs !== null
                          ? `${row.missPenaltyMs >= 0 ? '+' : ''}${row.missPenaltyMs} ms`
                          : '―'}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {row.totalErrors}回 / {row.totalInstructionRechecks}回
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {row.uiId === 'u00' ? (
                          <span className="text-slate-500">基準UI</span>
                        ) : row.reverted ? (
                          <span className="rounded bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-950">
                            戻した
                          </span>
                        ) : (
                          <span className="rounded bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-900">
                            維持
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-950 whitespace-nowrap">
                        {row.meanSubjective !== null ? row.meanSubjective.toFixed(2) : '―'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="rounded bg-slate-100 px-2.5 py-0.5 text-sm font-medium text-slate-800">
                          {row.divergenceLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm space-y-2.5 text-sm text-slate-800">
          <div className="flex flex-wrap items-center gap-4 text-slate-600 tabular-nums">
            {session.consentedAtIso && <span>同意取得時刻：{session.consentedAtIso}</span>}
            <span>
              DOM自動計測済みUI数：{Object.keys(session.blockDomSummaries ?? {}).length} /{' '}
              {session.uiOrder.length}
            </span>
            {uploadResult && <span>送信状態：{uploadResult.message}</span>}
          </div>
          {session.postExperimentNote && (
            <div className="rounded-xl border border-slate-200 bg-[#fafbfc] px-4 py-2.5">
              <span className="font-bold text-slate-900">実験終了後の全体感想：</span>
              <span>{session.postExperimentNote}</span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
