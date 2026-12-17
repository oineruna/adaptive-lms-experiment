import React, { useState } from 'react';
import { CheckSquare, Code2, Copy, Crosshair, RotateCcw, X } from 'lucide-react';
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

  const exportPayload =
    diff && currentSnapshot
      ? {
          beforeUiId: diff.beforeUiId,
          afterUiId: diff.afterUiId,
          viewport: `${diff.viewportWidth}x${diff.viewportHeight}`,
          // Self DOM & Visual Surface
          listColumnCount: currentSnapshot.listColumnCount,
          interactiveElementCount: currentSnapshot.interactiveElementCount,
          navAreaRatio: currentSnapshot.navAreaRatio,
          meanItemAreaNorm: currentSnapshot.meanItemAreaNorm,
          meanFontSizePx: currentSnapshot.meanFontSizePx,
          meanBorderWidthPx: currentSnapshot.meanBorderWidthPx,
          meanBorderRadiusPx: currentSnapshot.meanBorderRadiusPx,
          shadowedItemRatio: currentSnapshot.shadowedItemRatio,
          meanItemContrastRatio: currentSnapshot.meanItemContrastRatio,
          backdropBlurAfterPx: diff.backdropBlurAfterPx,
          // Geometry & Alignment Graph Diff
          navShiftDistPx: diff.navShiftDistPx,
          navShiftNorm: diff.navShiftNorm,
          navToList: `${diff.navToListBefore} -> ${diff.navToListAfter}`,
          navParentAlign: currentSnapshot.navParentAlign.join(','),
          meanItemShiftPx: diff.meanItemShiftPx,
          meanItemShiftNorm: diff.meanItemShiftNorm,
          meanItemShiftDyPx: diff.meanItemShiftDyPx,
          meanItemAreaRatio: diff.meanItemAreaRatio,
          alignmentChangeRatio: diff.alignmentChangeRatio,
          alignmentEdgeChangeRatio: diff.alignmentEdgeChangeRatio,
          parentChildAlignChangeRatio: diff.parentChildAlignChangeRatio,
          visibleItems: `${diff.visibleItemsBefore} -> ${diff.visibleItemsAfter}`,
          hiddenItemRatio: diff.hiddenItemRatio,
          minItemOpacityAfter: diff.minItemOpacityAfter
        }
      : null;

  const handleCopyJson = async () => {
    if (!exportPayload) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(exportPayload, null, 2));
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
      className="fixed right-5 bottom-5 z-50 flex max-h-[82vh] w-[476px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-[20px] bg-white text-zinc-900 shadow-[0_16px_44px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.06]"
    >
      <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-zinc-950 whitespace-nowrap">
            DOM ＆ Alignment Graph 実測差分
          </div>
          <div className="font-ui-mono text-sm text-zinc-500 tabular-nums">
            {baselineSnapshot
              ? `基準 ${baselineSnapshot.uiId.toUpperCase()} → 現在 ${currentUiId.toUpperCase()}`
              : `現在 ${currentUiId.toUpperCase()}（基準未取得）`}
          </div>
        </div>
        <button
          type="button"
          aria-label="DOM差分インスペクタを閉じる"
          onClick={onClose}
          className="ui-control rounded-xl bg-[#f4f4f5] p-2 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-950 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="overflow-y-auto px-5 pb-5 space-y-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCaptureBaselineHere}
            className="ui-control inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
          >
            <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{currentUiId.toUpperCase()} を基準に固定</span>
          </button>
          {currentUiId !== 'u00' && (
            <button
              type="button"
              onClick={onJumpToU00Baseline}
              className="ui-control inline-flex items-center gap-1.5 rounded-xl bg-[#f4f4f5] px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>U00を基準に取る</span>
            </button>
          )}
        </div>

        {!hasTaggedDom ? (
          <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950">
            このUI（{currentUiId.toUpperCase()}）には計測タグがありません．
          </div>
        ) : !diff || !currentSnapshot ? (
          <div className="rounded-xl bg-[#f4f4f5] px-4 py-3 text-sm text-zinc-600">
            基準画面（例：U00）を固定して別UIへ切り替えると差分が表示されます．
          </div>
        ) : (
          <>
            {!diff.sameDomain && (
              <div className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-950">
                基準取得時と別領域を表示中です．同一領域で比べると正確に計測できます．
              </div>
            )}

            {/* 4軸サマリーグリッド */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#f4f4f5] p-3.5 space-y-1">
                <div className="text-sm font-medium text-zinc-500">1. 空間変位 (Geometry)</div>
                <div className="font-ui-mono text-base font-semibold text-zinc-950 tabular-nums">
                  ナビ：{fmtPx(diff.navShiftDistPx)}
                  {diff.navShiftNorm !== null ? ` (${Math.round(diff.navShiftNorm * 100)}%)` : ''}
                </div>
                <div className="font-ui-mono text-sm text-zinc-600 tabular-nums">
                  項目移動：{fmtPx(diff.meanItemShiftPx)} / 縦 {fmtPx(diff.meanItemShiftDyPx, true)}
                </div>
                <div className="font-ui-mono text-sm text-zinc-500 tabular-nums">
                  面積比：{diff.meanItemAreaRatio !== null ? `${diff.meanItemAreaRatio.toFixed(2)}x` : '--'}
                </div>
              </div>

              <div className="rounded-xl bg-[#f4f4f5] p-3.5 space-y-1">
                <div className="text-sm font-medium text-zinc-500">2. Alignment Graph</div>
                <div className="font-ui-mono text-base font-semibold text-zinc-950 tabular-nums">
                  {DIR_LABEL[diff.navToListBefore]} → {DIR_LABEL[diff.navToListAfter]}
                </div>
                <div className="font-ui-mono text-sm text-zinc-600 tabular-nums">
                  兄弟方向：{Math.round(diff.alignmentChangeRatio * 100)}% ／ 端揃込：{Math.round(diff.alignmentEdgeChangeRatio * 100)}%
                </div>
                <div className="font-ui-mono text-sm text-zinc-500 tabular-nums">
                  親子揃え変化：{Math.round(diff.parentChildAlignChangeRatio * 100)}%
                </div>
              </div>

              <div className="rounded-xl bg-[#f4f4f5] p-3.5 space-y-1">
                <div className="text-sm font-medium text-zinc-500">3. 構造密度・可視性</div>
                <div className="font-ui-mono text-base font-semibold text-zinc-950 tabular-nums">
                  {currentSnapshot.listColumnCount}列 ／ 隠蔽 {Math.round(diff.hiddenItemRatio * 100)}%
                </div>
                <div className="font-ui-mono text-sm text-zinc-600 tabular-nums">
                  表示：{diff.visibleItemsBefore}→{diff.visibleItemsAfter}件（操作要素 {currentSnapshot.interactiveElementCount}）
                </div>
                <div className="font-ui-mono text-sm text-zinc-500 tabular-nums">
                  ナビ占有：{Math.round(currentSnapshot.navAreaRatio * 100)}%
                </div>
              </div>

              <div className="rounded-xl bg-[#f4f4f5] p-3.5 space-y-1">
                <div className="text-sm font-medium text-zinc-500">4. 視覚表層 (Style)</div>
                <div className="font-ui-mono text-base font-semibold text-zinc-950 tabular-nums">
                  対比：{currentSnapshot.meanItemContrastRatio !== null ? `${currentSnapshot.meanItemContrastRatio}:1` : '--'}
                </div>
                <div className="font-ui-mono text-sm text-zinc-600 tabular-nums">
                  枠 {currentSnapshot.meanBorderWidthPx}px ／ 角丸 {currentSnapshot.meanBorderRadiusPx}px
                </div>
                <div className="font-ui-mono text-sm text-zinc-500 tabular-nums">
                  ぼかし {diff.backdropBlurAfterPx.toFixed(0)}px ／ 影 {Math.round(currentSnapshot.shadowedItemRatio * 100)}%
                </div>
              </div>
            </div>

            {/* 項目ごとの実測ズレ表 */}
            <div className="rounded-xl bg-[#f4f4f5] p-3 space-y-2">
              <div className="flex items-center justify-between px-1 font-semibold text-zinc-800">
                <span>各課題アイテムの座標変化</span>
                <span className="font-ui-mono text-zinc-500 tabular-nums">
                  {diff.viewportWidth}x{diff.viewportHeight}
                </span>
              </div>
              <div className="rounded-lg bg-white divide-y divide-zinc-100 max-h-40 overflow-y-auto">
                {diff.workItemDeltas.map(row => (
                  <div
                    key={row.key}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                  >
                    <span className="truncate font-medium text-zinc-900">
                      {itemTitleMap[row.key] ?? row.key}
                    </span>
                    {row.status === 'hidden' ? (
                      <span className="rounded-md bg-rose-100 px-2 py-0.5 font-medium text-rose-900 whitespace-nowrap">
                        非表示
                      </span>
                    ) : row.status === 'added' ? (
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700 whitespace-nowrap">
                        新規
                      </span>
                    ) : (
                      <span className="font-ui-mono text-zinc-600 tabular-nums whitespace-nowrap">
                        dx {fmtPx(row.dxPx, true)} / dy {fmtPx(row.dyPx, true)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 生JSONデータプレビュー */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowJson(prev => !prev)}
                  className="ui-control inline-flex items-center gap-1.5 rounded-xl bg-[#f4f4f5] px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>{showJson ? 'JSONを隠す' : 'JSONを見る'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="ui-control inline-flex items-center gap-1.5 rounded-xl bg-[#f4f4f5] px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
                >
                  {copied ? (
                    <>
                      <CheckSquare className="h-4 w-4 text-zinc-900" aria-hidden="true" />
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

              {showJson && exportPayload && (
                <pre className="max-h-52 overflow-auto rounded-xl bg-zinc-900 p-3.5 font-ui-mono text-sm leading-snug text-zinc-100 tabular-nums">
                  {JSON.stringify(exportPayload, null, 2)}
                </pre>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
