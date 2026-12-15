import React from 'react';
import { Download, RotateCcw } from 'lucide-react';
import type { UploadResult } from '../core/resultUploader';
import {
  buildCanonicalSessionExport,
  computeSummaryMetrics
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

  const rawMin = times.length > 0 ? Math.min(...times) : 0;
  const rawMax = times.length > 0 ? Math.max(...times) : 10000;
  const hasSpread = rawMax - rawMin > 50;
  const minMs = hasSpread
    ? Math.max(0, Math.floor(rawMin * 0.85))
    : Math.max(0, Math.floor(rawMin * 0.85));
  const maxMs = hasSpread
    ? Math.ceil(rawMax * 1.12)
    : Math.max(Math.ceil(rawMax * 1.25), rawMin + 5000);
  const midMs = Math.round((minMs + maxMs) / 2);

  // 4象限プロット上の点座標とラベル重なり回避（同一座標に9点重なっても衝突ゼロで配置）
  const placedPoints = (() => {
    const boxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const dySteps = [-16, 18, -36, 38, -56, 58, 78, -76, 98, 118, 138];

    return plottable.map(row => {
      const xNorm = maxMs > minMs ? ((row.plotMs as number) - minMs) / (maxMs - minMs) : 0.5;
      const cx = 100 + Math.min(1, Math.max(0, xNorm)) * 710;
      const cy = 275 - (((row.meanSubjective as number) - 1) / 4) * 235;
      const spec = UI_CATALOG_MAP[row.uiId];
      const estW = Math.max(66, spec.shortLabel.length * 13 + 8);
      const estH = 19;
      const preferRight = cx < 640;

      const candidates: Array<{ lx: number; ly: number; anchor: 'start' | 'end' }> = [];
      for (const colOffset of [0, 1, 2]) {
        const dx = 14 + colOffset * 132;
        for (const dy of dySteps) {
          if (preferRight) {
            candidates.push({ lx: cx + dx, ly: cy + dy, anchor: 'start' });
            if (colOffset === 0) candidates.push({ lx: cx - dx, ly: cy + dy, anchor: 'end' });
          } else {
            candidates.push({ lx: cx - dx, ly: cy + dy, anchor: 'end' });
            if (colOffset === 0) candidates.push({ lx: cx + dx, ly: cy + dy, anchor: 'start' });
          }
        }
      }

      let chosen = { lx: cx + 14, ly: cy + 5, anchor: 'start' as 'start' | 'end' };
      for (const cand of candidates) {
        const x1 = cand.anchor === 'start' ? cand.lx : cand.lx - estW;
        const x2 = x1 + estW;
        const y1 = cand.ly - estH;
        const y2 = cand.ly + 4;
        if (x1 < 80 || x2 > 840 || y1 < 54 || y2 > 266) continue;
        const overlaps = boxes.some(b => !(x2 < b.x1 || x1 > b.x2 || y2 < b.y1 || y1 > b.y2));
        if (!overlaps) {
          boxes.push({ x1, y1, x2, y2 });
          chosen = cand;
          break;
        }
      }
      return { row, cx, cy, label: spec.shortLabel, ...chosen };
    });
  })();

  return (
    <div className="min-h-screen bg-[#f3f3f4] px-6 py-8 text-zinc-900">
      <div className="mx-auto max-w-6xl space-y-7 animate-stage-enter">
        <header className="rounded-[20px] bg-white p-7 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] flex flex-wrap items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="text-sm font-medium text-zinc-500 tabular-nums">
              参加者ID：{session.config.participantId} ／ 方式：
              {session.config.triggerMode === 'history-triggered' ? '履歴切替' : '静的比較'} ／ 教示：
              {(session.config.instructionMode ?? 'accuracy-priority') === 'accuracy-priority'
                ? '誤操作防止・正確性重視'
                : '標準ペース'}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
              客観動作指標 × 主観評価サマリー
            </h1>
            <p className="text-sm leading-[1.6] text-zinc-600">
              完了時間・生マウス軌跡・最小移動距離・DOM差分・主観評価・最終選好を 1 つの JSON ファイルで出力できます．
            </p>
            {session.finalPreference && (
              <div className="pt-1 flex flex-wrap gap-2 text-sm">
                <span className="rounded-lg bg-blue-50 px-3 py-1 font-semibold text-[#1d4ed8]">
                  最選好：{session.finalPreference.favoriteUiId.toUpperCase()}（{UI_CATALOG_MAP[session.finalPreference.favoriteUiId]?.shortLabel}）
                </span>
                {session.finalPreference.fastestUiId && (
                  <span className="rounded-lg bg-amber-50 px-3 py-1 font-semibold text-[#b45309]">
                    体感最速：{session.finalPreference.fastestUiId.toUpperCase()}（{UI_CATALOG_MAP[session.finalPreference.fastestUiId]?.shortLabel}）
                  </span>
                )}
                <span className="rounded-lg bg-teal-50 px-3 py-1 font-semibold text-[#0f766e]">
                  最操作性：{session.finalPreference.easiestUiId.toUpperCase()}（{UI_CATALOG_MAP[session.finalPreference.easiestUiId]?.shortLabel}）
                </span>
                <span className="rounded-lg bg-rose-50 px-3 py-1 font-semibold text-rose-700">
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
                  `${session.config.participantId}_full_data.json`,
                  JSON.stringify(buildCanonicalSessionExport(session), null, 2),
                  'application/json'
                )
              }
              className="ui-control inline-flex items-center gap-2 rounded-xl bg-[#1d4ed8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>全データ JSON 出力</span>
            </button>
            <button
              type="button"
              onClick={onReturnWorkbench}
              className="ui-control inline-flex items-center gap-2 rounded-xl bg-[#f4f4f5] px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>設定画面へ戻る</span>
            </button>
          </div>
        </header>

        {plottable.length > 0 && (
          <section className="rounded-[20px] bg-white p-7 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold text-zinc-950">
                主観平均点 × 純適応UI完了時間（ms）4象限プロット
              </h2>
              <span className="text-sm text-zinc-500">
                左上＝高速かつ好感 ／ 左下＝高速だが主観低下（乖離領域）
              </span>
            </div>

            <div className="overflow-x-auto">
              <svg viewBox="0 0 880 350" className="w-full rounded-xl bg-[#f4f4f5]">
                <line x1="75" y1="30" x2="75" y2="285" stroke="#71717a" strokeWidth="1.5" />
                <line x1="75" y1="285" x2="845" y2="285" stroke="#71717a" strokeWidth="1.5" />
                <line x1="75" y1="158" x2="845" y2="158" stroke="#d4d4d8" strokeDasharray="4 4" />
                <line x1="460" y1="30" x2="460" y2="285" stroke="#d4d4d8" strokeDasharray="4 4" />

                <text x="90" y="48" fontSize="14" fill="#52525b">理想（高速・好感）</text>
                <text x="832" y="48" fontSize="14" fill="#52525b" textAnchor="end">低速・好感</text>
                <text x="90" y="272" fontSize="14" fill="#52525b">乖離（高速・違和感大）</text>
                <text x="832" y="272" fontSize="14" fill="#52525b" textAnchor="end">低速・低評価</text>

                <text x="16" y="42" fontSize="14" fill="#52525b">5.0点</text>
                <text x="16" y="163" fontSize="14" fill="#52525b">3.0点</text>
                <text x="16" y="285" fontSize="14" fill="#52525b">1.0点</text>

                <text x="75" y="308" fontSize="14" fill="#52525b" textAnchor="start">
                  {Math.round(minMs)} ms
                </text>
                <text x="460" y="308" fontSize="14" fill="#52525b" textAnchor="middle">
                  {midMs} ms
                </text>
                <text x="845" y="308" fontSize="14" fill="#52525b" textAnchor="end">
                  {Math.round(maxMs)} ms
                </text>
                <text x="460" y="336" fontSize="14" fill="#18181b" fontWeight="600" textAnchor="middle">
                  適応UI純平均完了時間（左ほど高速・U00事前試行を除く）
                </text>

                {placedPoints.map(({ row, cx, cy, lx, ly, anchor, label }) => (
                  <g key={row.uiId}>
                    {Math.hypot(lx - cx, ly - cy) > 26 && (
                      <line
                        x1={cx}
                        y1={cy}
                        x2={lx}
                        y2={ly - 4}
                        stroke="#a1a1aa"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={row.reverted ? 8 : 7}
                      fill={row.reverted ? '#d97706' : '#1d4ed8'}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={lx}
                      y={ly}
                      fontSize="13.5"
                      fill="#18181b"
                      fontWeight="600"
                      textAnchor={anchor}
                    >
                      {label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </section>
        )}

        <section className="overflow-hidden rounded-[20px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04]">
          <div className="px-7 pt-6 pb-4">
            <h2 className="text-base font-semibold text-zinc-950">
              UI別の客観成績・対U00時間差・主観集計
            </h2>
          </div>
          <div className="overflow-x-auto px-3 pb-4">
            <table className="w-full border-collapse text-left text-sm tabular-nums">
              <thead className="bg-[#f4f4f5] text-zinc-700">
                <tr>
                  <th className="rounded-l-xl px-4 py-3 font-semibold whitespace-nowrap">UI名</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">純平均時間</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">初動停止</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">クリック / 移動距離</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">切替直後 / 定着</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">対U00時間差</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Z外れ遅延</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">誤操作 / 見返し</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">標準復帰</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">主観平均</th>
                  <th className="rounded-r-xl px-4 py-3 font-semibold whitespace-nowrap">乖離区分</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {summaries.map(row => {
                  const spec = UI_CATALOG_MAP[row.uiId];
                  const shownMs = row.pureAdaptedMeanMs ?? row.meanTotalMs;
                  return (
                    <tr key={row.uiId} className="hover:bg-zinc-50">
                      <td className="px-4 py-3.5 font-semibold text-zinc-950 whitespace-nowrap">{spec.name}</td>
                      <td className="px-4 py-3.5 font-semibold text-zinc-900 whitespace-nowrap">
                        {shownMs !== null ? `${shownMs} ms` : '―'}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600 whitespace-nowrap">
                        {row.meanFirstActionMs !== null ? `${row.meanFirstActionMs} ms` : '―'}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600 whitespace-nowrap">
                        {row.meanMouseClicks !== null
                          ? `${row.meanMouseClicks}回 / ${row.meanMouseDistancePx ?? 0}px`
                          : '―'}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600 whitespace-nowrap">
                        {row.transitionTrialMs !== null || row.settledMeanMs !== null
                          ? `${row.transitionTrialMs !== null ? `${row.transitionTrialMs}` : '―'} → ${
                              row.settledMeanMs !== null ? `${row.settledMeanMs} ms` : '―'
                            }`
                          : row.preTriggerMeanMs !== null && row.postTriggerMeanMs !== null
                            ? `${row.preTriggerMeanMs} → ${row.postTriggerMeanMs} ms`
                            : '―'}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600 whitespace-nowrap">
                        {row.deltaVsU00Ms !== null
                          ? `${row.deltaVsU00Ms >= 0 ? '+' : ''}${row.deltaVsU00Ms} ms`
                          : '―'}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600 whitespace-nowrap">
                        {row.missPenaltyMs !== null
                          ? `${row.missPenaltyMs >= 0 ? '+' : ''}${row.missPenaltyMs} ms`
                          : '―'}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600 whitespace-nowrap">
                        {row.totalErrors}回 / {row.totalInstructionRechecks}回
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {row.uiId === 'u00' ? (
                          <span className="text-zinc-500">基準UI</span>
                        ) : row.reverted ? (
                          <span className="rounded-lg bg-amber-100 px-2.5 py-1 font-medium text-amber-950">
                            戻した
                          </span>
                        ) : (
                          <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-medium text-[#1d4ed8]">
                            維持
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-zinc-950 whitespace-nowrap">
                        {row.meanSubjective !== null ? row.meanSubjective.toFixed(2) : '―'}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="rounded-lg bg-[#f4f4f5] px-2.5 py-1 text-sm font-medium text-zinc-700">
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

        <section className="rounded-[20px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-3 text-sm text-zinc-700">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-zinc-600 tabular-nums">
            {session.consentedAtIso && <span>同意時刻：{session.consentedAtIso}</span>}
            <span>
              DOM計測済みUI：{Object.keys(session.blockDomSummaries ?? {}).length} /{' '}
              {session.uiOrder.length}
            </span>
            {uploadResult && <span>送信状態：{uploadResult.message}</span>}
          </div>
          {session.postExperimentNote && (
            <div className="rounded-xl bg-[#f4f4f5] px-4 py-3">
              <span className="font-semibold text-zinc-900">全体感想：</span>
              <span>{session.postExperimentNote}</span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
