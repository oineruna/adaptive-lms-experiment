import React, { useState } from 'react';
import { Check, Code2, Copy, Crosshair, RotateCcw, X } from 'lucide-react';
import type { DomLayoutSnapshot, DomTransitionDiff, RelativeDir } from '../core/domMetrics';
import type { UiVariantId } from '../types/experiment';

interface DomDiffInspectorProps {
  currentUiId: UiVariantId;
  baselineSnapshot: DomLayoutSnapshot | null;
  currentSnapshot: DomLayoutSnapshot | null;
  diff: DomTransitionDiff | null;
  itemTitleMap: Record<string, string>;
  onCaptureBaselineHere: () => void;
  onJumpToU00Baseline: () => void;
  onClose: () => void;
}

const DIR_LABEL: Record<RelativeDir, string> = {
  L: '左 (L)',
  R: '右 (R)',
  A: '上 (A)',
  B: '下 (B)',
  OVERLAP: '重なり',
  MISSING: 'なし'
};

function fmtPx(val: number | null, signed = false): string {
  if (val === null) return '--';
  const sign = signed && val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1)}px`;
}

export const DomDiffInspector: React.FC<DomDiffInspectorProps> = ({
  currentUiId,
  baselineSnapshot,
  currentSnapshot,
  diff,
  itemTitleMap,
  onCaptureBaselineHere,
  onJumpToU00Baseline,
  onClose
}) => {
  const [showJson, setShowJson] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyJson = async () => {
    if (!diff) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(diff, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const hasTaggedDom =
    currentSnapshot !== null &&
    (currentSnapshot.navContainer !== null || currentSnapshot.visibleItemCount > 0);

  return (
    <aside
      aria-label="DOM差分インスペクタ"
      className="animate-panel-reveal fixed right-5 bottom-5 z-50 flex max-h-[82vh] w-[460px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-zinc-300 bg-white/96 text-zinc-900 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-4 py-3">
        <div className="min-w-0">
          <div className="text-sm font-bold text-zinc-950 whitespace-nowrap">
            DOM実測スナップショット ＆ 変更前後差分
          </div>
          <div className="font-ui-mono text-sm text-zinc-600 tabular-nums">
            {baselineSnapshot
              ? `基準 ${baselineSnapshot.uiId.toUpperCase()} → 現在 ${currentUiId.toUpperCase()}`
              : `現在 ${currentUiId.toUpperCase()}（基準未取得）`}
          </div>
        </div>
        <button
          type="button"
          aria-label="DOM差分インスペクタを閉じる"
          onClick={onClose}
          className="ui-control rounded-lg border border-zinc-300 bg-white p-1.5 text-zinc-700 hover:bg-zinc-100 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="overflow-y-auto p-4 space-y-3.5 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCaptureBaselineHere}
            className="ui-control inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
          >
            <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            <span>今の {currentUiId.toUpperCase()} を基準(Before)に固定</span>
          </button>
          {currentUiId !== 'u00' && (
            <button
              type="button"
              onClick={onJumpToU00Baseline}
              className="ui-control inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>U00を基準に取る</span>
            </button>
          )}
        </div>

        {!hasTaggedDom ? (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-sm text-amber-950">
            このUI（{currentUiId.toUpperCase()}）にはまだ計測タグを付与していません．まずは対応済みの{' '}
            <strong>U00 / U01 / U09 / U11 / U13 / U15 / U19 / U24 / U25 / U26</strong>{' '}
            で動作をご確認ください．
          </div>
        ) : !diff ? (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 text-sm text-zinc-700">
            まず基準画面（例：U00）を固定してから，別のUIへ切り替えると変更前後の実測差分が表示されます．
          </div>
        ) : (
          <>
            {!diff.sameDomain && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
                基準取得時と別領域を表示中です．同一領域で比べると項目単位のズレが正確に測れます．
              </div>
            )}

            {/* 4軸サマリーグリッド */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-1">
                <div className="font-semibold text-zinc-600">1. 空間変位 (Geometry)</div>
                <div className="font-ui-mono text-base font-bold text-zinc-950 tabular-nums">
                  ナビ移動：{fmtPx(diff.navShiftDistPx)}
                </div>
                <div className="font-ui-mono text-sm text-zinc-700 tabular-nums">
                  項目縦ズレ：{fmtPx(diff.meanItemShiftDyPx, true)}
                </div>
                <div className="font-ui-mono text-sm text-zinc-600 tabular-nums">
                  面積比：{diff.meanItemAreaRatio !== null ? `${diff.meanItemAreaRatio.toFixed(2)}x` : '--'}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-1">
                <div className="font-semibold text-zinc-600">2. 配置関係 (Alignment)</div>
                <div className="font-ui-mono text-base font-bold text-zinc-950 tabular-nums">
                  {DIR_LABEL[diff.navToListBefore]} → {DIR_LABEL[diff.navToListAfter]}
                </div>
                <div className="font-ui-mono text-sm text-zinc-700 tabular-nums">
                  関係変化：{diff.alignmentChangedEdges}/{diff.alignmentTotalEdges} ({Math.round(diff.alignmentChangeRatio * 100)}%)
                </div>
                <div className="text-sm text-zinc-600">
                  ナビ配置：{diff.navRelationChanged ? '変化あり' : '維持'}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-1">
                <div className="font-semibold text-zinc-600">3. 可視・隠蔽 (Visibility)</div>
                <div className="font-ui-mono text-base font-bold text-zinc-950 tabular-nums">
                  隠蔽率：{Math.round(diff.hiddenItemRatio * 100)}%
                </div>
                <div className="font-ui-mono text-sm text-zinc-700 tabular-nums">
                  表示件数：{diff.visibleItemsBefore}件 → {diff.visibleItemsAfter}件
                </div>
                <div className="font-ui-mono text-sm text-zinc-600 tabular-nums">
                  画面外押出：{diff.outOfViewportAddedCount}件
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-1">
                <div className="font-semibold text-zinc-600">4. 視覚介入 (Style)</div>
                <div className="font-ui-mono text-base font-bold text-zinc-950 tabular-nums">
                  最小透明度：{diff.minItemOpacityAfter.toFixed(2)}
                </div>
                <div className="font-ui-mono text-sm text-zinc-700 tabular-nums">
                  ぼかし：{diff.backdropBlurAfterPx.toFixed(0)}px
                </div>
                <div className="text-sm text-zinc-600">
                  {diff.bannerInserted
                    ? '割込バナーあり'
                    : diff.visualSpotAdded
                      ? '対象強調あり'
                      : '強調・割込なし'}
                </div>
              </div>
            </div>

            {/* 項目ごとの実測ズレ表 */}
            <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
              <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-3 py-2 font-semibold text-zinc-800">
                <span>各課題アイテムの座標変化（実測）</span>
                <span className="font-ui-mono text-zinc-500 tabular-nums">
                  {diff.viewportWidth}x{diff.viewportHeight}
                </span>
              </div>
              <div className="divide-y divide-zinc-100 max-h-44 overflow-y-auto">
                {diff.workItemDeltas.map(row => (
                  <div
                    key={row.key}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                  >
                    <span className="truncate font-medium text-zinc-900">
                      {itemTitleMap[row.key] ?? row.key}
                    </span>
                    {row.status === 'hidden' ? (
                      <span className="rounded bg-rose-100 px-2 py-0.5 font-semibold text-rose-900 whitespace-nowrap">
                        隠蔽（非表示）
                      </span>
                    ) : row.status === 'added' ? (
                      <span className="rounded bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700 whitespace-nowrap">
                        新規表示
                      </span>
                    ) : (
                      <span className="font-ui-mono text-zinc-700 tabular-nums whitespace-nowrap">
                        dx {fmtPx(row.dxPx, true)} / dy {fmtPx(row.dyPx, true)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 生JSONデータプレビュー（保存される数字そのもの） */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowJson(prev => !prev)}
                  className="ui-control inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>{showJson ? '保存JSONプレビューを隠す' : '保存されるJSON数値を見る'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="ui-control inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>コピー済み</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>JSONコピー</span>
                    </>
                  )}
                </button>
              </div>

              {showJson && (
                <pre className="max-h-52 overflow-auto rounded-xl border border-zinc-200 bg-zinc-950 p-3 font-ui-mono text-sm leading-snug text-zinc-100 tabular-nums">
                  {JSON.stringify(
                    {
                      beforeUiId: diff.beforeUiId,
                      afterUiId: diff.afterUiId,
                      viewport: `${diff.viewportWidth}x${diff.viewportHeight}`,
                      navShiftDistPx: diff.navShiftDistPx,
                      navShiftNorm: diff.navShiftNorm,
                      navToList: `${diff.navToListBefore} -> ${diff.navToListAfter}`,
                      meanItemShiftPx: diff.meanItemShiftPx,
                      meanItemShiftDyPx: diff.meanItemShiftDyPx,
                      meanItemAreaRatio: diff.meanItemAreaRatio,
                      alignmentChangeRatio: diff.alignmentChangeRatio,
                      visibleItems: `${diff.visibleItemsBefore} -> ${diff.visibleItemsAfter}`,
                      hiddenItemRatio: diff.hiddenItemRatio,
                      minItemOpacityAfter: diff.minItemOpacityAfter,
                      backdropBlurAfterPx: diff.backdropBlurAfterPx,
                      visualSpotAdded: diff.visualSpotAdded,
                      bannerInserted: diff.bannerInserted
                    },
                    null,
                    2
                  )}
                </pre>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
