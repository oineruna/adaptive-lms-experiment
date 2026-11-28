import type { DomainAreaId, UiVariantId } from '../types/experiment';

export type RelativeDir = 'L' | 'R' | 'A' | 'B' | 'OVERLAP' | 'MISSING';

export interface DomElementBox {
  role: string;
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
  area: number;
  visibleInViewport: boolean;
  opacity: number;
  backdropBlurPx: number;
  borderWidthPx: number;
  backgroundColor: string;
  borderColor: string;
  isSpotted: boolean;
}

export interface AlignmentEdge {
  from: string;
  to: string;
  relation: RelativeDir;
  alignedEdges: string[];
}

export interface DomLayoutSnapshot {
  uiId: UiVariantId;
  activeDomain: DomainAreaId;
  capturedAtIso: string;
  viewportWidth: number;
  viewportHeight: number;
  viewportDiagonal: number;
  expectedItemIds: string[];
  navContainer: DomElementBox | null;
  listContainer: DomElementBox | null;
  navItems: Record<string, DomElementBox>;
  workItems: Record<string, DomElementBox>;
  navToListRelation: RelativeDir;
  itemAlignmentEdges: AlignmentEdge[];
  visibleItemCount: number;
  inViewportItemCount: number;
  minItemOpacity: number;
  maxBackdropBlurPx: number;
  hasSpotHighlight: boolean;
  hasBannerInsert: boolean;
}

export interface ElementShiftDetail {
  key: string;
  label?: string;
  status: 'matched' | 'hidden' | 'added';
  beforeX: number | null;
  beforeY: number | null;
  afterX: number | null;
  afterY: number | null;
  dxPx: number | null;
  dyPx: number | null;
  distPx: number | null;
  areaRatio: number | null;
  opacityAfter: number | null;
}

export interface DomTransitionDiff {
  beforeUiId: UiVariantId;
  afterUiId: UiVariantId;
  sameDomain: boolean;
  viewportWidth: number;
  viewportHeight: number;
  // 1. Geometry (px & viewport-normalized)
  navShiftDxPx: number | null;
  navShiftDyPx: number | null;
  navShiftDistPx: number | null;
  navShiftNorm: number | null;
  navItemMeanShiftPx: number | null;
  meanItemShiftPx: number | null;
  meanItemShiftDyPx: number | null;
  maxItemShiftPx: number | null;
  meanItemAreaRatio: number | null;
  // 2. Alignment Graph (Walsh et al., 2020)
  navToListBefore: RelativeDir;
  navToListAfter: RelativeDir;
  navRelationChanged: boolean;
  alignmentChangedEdges: number;
  alignmentTotalEdges: number;
  alignmentChangeRatio: number;
  // 3. Visibility & Occlusion (Walsh et al., 2020)
  visibleItemsBefore: number;
  visibleItemsAfter: number;
  hiddenItemCount: number;
  hiddenItemRatio: number;
  outOfViewportAddedCount: number;
  // 4. Visual Style / Salience (Computed Style)
  minItemOpacityBefore: number;
  minItemOpacityAfter: number;
  backdropBlurBeforePx: number;
  backdropBlurAfterPx: number;
  visualSpotAdded: boolean;
  bannerInserted: boolean;
  // Per-element trace
  navItemDeltas: ElementShiftDetail[];
  workItemDeltas: ElementShiftDetail[];
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function round3(val: number): number {
  return Math.round(val * 1000) / 1000;
}

export function parseBackdropBlurPx(raw: string | null | undefined): number {
  if (!raw || raw === 'none') return 0;
  const match = raw.match(/blur\(\s*([\d.]+)px\s*\)/i);
  return match ? Number.parseFloat(match[1]) || 0 : 0;
}

export function computeRelativeRelation(
  a: Pick<DomElementBox, 'x' | 'y' | 'width' | 'height' | 'cx' | 'cy'> | null,
  b: Pick<DomElementBox, 'x' | 'y' | 'width' | 'height' | 'cx' | 'cy'> | null,
  tolerancePx = 6
): { relation: RelativeDir; alignedEdges: string[] } {
  if (!a || !b) {
    return { relation: 'MISSING', alignedEdges: [] };
  }

  const aRight = a.x + a.width;
  const aBottom = a.y + a.height;
  const bRight = b.x + b.width;
  const bBottom = b.y + b.height;

  const alignedEdges: string[] = [];
  if (Math.abs(a.x - b.x) <= tolerancePx) alignedEdges.push('LE');
  if (Math.abs(aRight - bRight) <= tolerancePx) alignedEdges.push('RE');
  if (Math.abs(a.y - b.y) <= tolerancePx) alignedEdges.push('TE');
  if (Math.abs(aBottom - bBottom) <= tolerancePx) alignedEdges.push('BE');

  if (aRight <= b.x + tolerancePx) {
    return { relation: 'L', alignedEdges };
  }
  if (bRight <= a.x + tolerancePx) {
    return { relation: 'R', alignedEdges };
  }
  if (aBottom <= b.y + tolerancePx) {
    return { relation: 'A', alignedEdges };
  }
  if (bBottom <= a.y + tolerancePx) {
    return { relation: 'B', alignedEdges };
  }

  // Boxes overlap or one contains another: fall back to center axis if clearly separated
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  if (Math.abs(dx) < tolerancePx && Math.abs(dy) < tolerancePx) {
    return { relation: 'OVERLAP', alignedEdges };
  }
  if (Math.abs(dx) >= Math.abs(dy)) {
    return { relation: dx > 0 ? 'L' : 'R', alignedEdges };
  }
  return { relation: dy > 0 ? 'A' : 'B', alignedEdges };
}

function readElementBox(
  el: Element,
  role: string,
  key: string,
  viewportW: number,
  viewportH: number
): DomElementBox | null {
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0.5 || rect.height <= 0.5) {
    return null;
  }

  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') {
    return null;
  }

  const opacity = Number.parseFloat(style.opacity || '1');
  const backdropRaw =
    style.backdropFilter ||
    (style as CSSStyleDeclaration & { webkitBackdropFilter?: string }).webkitBackdropFilter ||
    '';
  const backdropBlurPx = parseBackdropBlurPx(backdropRaw);
  const borderWidthPx = Number.parseFloat(style.borderTopWidth || '0') || 0;

  const visibleInViewport =
    rect.bottom > 0 &&
    rect.top < viewportH &&
    rect.right > 0 &&
    rect.left < viewportW;

  return {
    role,
    key,
    x: round1(rect.left),
    y: round1(rect.top),
    width: round1(rect.width),
    height: round1(rect.height),
    cx: round1(rect.left + rect.width / 2),
    cy: round1(rect.top + rect.height / 2),
    area: Math.round(rect.width * rect.height),
    visibleInViewport,
    opacity: round3(Number.isNaN(opacity) ? 1 : opacity),
    backdropBlurPx: round1(backdropBlurPx),
    borderWidthPx: round1(borderWidthPx),
    backgroundColor: style.backgroundColor || '',
    borderColor: style.borderTopColor || '',
    isSpotted: el.getAttribute('data-ui-spot') === 'true'
  };
}

export function buildItemAlignmentEdges(
  orderedKeys: string[],
  boxes: Record<string, DomElementBox>
): AlignmentEdge[] {
  const edges: AlignmentEdge[] = [];
  for (let i = 0; i < orderedKeys.length; i += 1) {
    for (let j = i + 1; j < orderedKeys.length; j += 1) {
      const k1 = orderedKeys[i];
      const k2 = orderedKeys[j];
      const b1 = boxes[k1] ?? null;
      const b2 = boxes[k2] ?? null;
      const { relation, alignedEdges } = computeRelativeRelation(b1, b2);
      edges.push({ from: k1, to: k2, relation, alignedEdges });
    }
  }
  return edges;
}

export function captureDomSnapshot(
  root: ParentNode,
  uiId: UiVariantId,
  activeDomain: DomainAreaId,
  expectedItemIds: string[]
): DomLayoutSnapshot {
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
  const viewportDiagonal = round1(Math.hypot(viewportWidth, viewportHeight));

  const navEl = root.querySelector('[data-ui-role="nav-container"]');
  const listEl = root.querySelector('[data-ui-role="list-container"]');
  const bannerEl = root.querySelector('[data-ui-role="banner-insert"]');

  const navContainer = navEl
    ? readElementBox(navEl, 'nav-container', 'nav', viewportWidth, viewportHeight)
    : null;
  const listContainer = listEl
    ? readElementBox(listEl, 'list-container', 'list', viewportWidth, viewportHeight)
    : null;

  const navItems: Record<string, DomElementBox> = {};
  root.querySelectorAll('[data-ui-role="nav-item"]').forEach(el => {
    const key = el.getAttribute('data-ui-key') ?? '';
    if (!key) return;
    const box = readElementBox(el, 'nav-item', key, viewportWidth, viewportHeight);
    if (box) navItems[key] = box;
  });

  const workItems: Record<string, DomElementBox> = {};
  root.querySelectorAll('[data-ui-role="work-item"]').forEach(el => {
    const key = el.getAttribute('data-ui-key') ?? '';
    if (!key) return;
    const box = readElementBox(el, 'work-item', key, viewportWidth, viewportHeight);
    if (box) workItems[key] = box;
  });

  const { relation: navToListRelation } = computeRelativeRelation(navContainer, listContainer);
  const itemKeys = expectedItemIds.length > 0 ? expectedItemIds : Object.keys(workItems);
  const itemAlignmentEdges = buildItemAlignmentEdges(itemKeys, workItems);

  const visibleBoxes = Object.values(workItems);
  const visibleItemCount = visibleBoxes.length;
  const inViewportItemCount = visibleBoxes.filter(b => b.visibleInViewport).length;

  const minItemOpacity =
    visibleBoxes.length > 0 ? Math.min(...visibleBoxes.map(b => b.opacity)) : 1;

  const blurCandidates = [
    navContainer?.backdropBlurPx ?? 0,
    listContainer?.backdropBlurPx ?? 0,
    ...visibleBoxes.map(b => b.backdropBlurPx)
  ];
  const maxBackdropBlurPx = Math.max(0, ...blurCandidates);
  const hasSpotHighlight = visibleBoxes.some(b => b.isSpotted);

  return {
    uiId,
    activeDomain,
    capturedAtIso: new Date().toISOString(),
    viewportWidth,
    viewportHeight,
    viewportDiagonal,
    expectedItemIds: itemKeys,
    navContainer,
    listContainer,
    navItems,
    workItems,
    navToListRelation,
    itemAlignmentEdges,
    visibleItemCount,
    inViewportItemCount,
    minItemOpacity: round3(minItemOpacity),
    maxBackdropBlurPx: round1(maxBackdropBlurPx),
    hasSpotHighlight,
    hasBannerInsert: Boolean(bannerEl)
  };
}

export function computeDomDiff(
  before: DomLayoutSnapshot,
  after: DomLayoutSnapshot
): DomTransitionDiff {
  const diag = after.viewportDiagonal || Math.hypot(after.viewportWidth, after.viewportHeight) || 1;

  // 1. Nav container shift
  let navShiftDxPx: number | null = null;
  let navShiftDyPx: number | null = null;
  let navShiftDistPx: number | null = null;
  let navShiftNorm: number | null = null;

  if (before.navContainer && after.navContainer) {
    navShiftDxPx = round1(after.navContainer.cx - before.navContainer.cx);
    navShiftDyPx = round1(after.navContainer.cy - before.navContainer.cy);
    navShiftDistPx = round1(Math.hypot(navShiftDxPx, navShiftDyPx));
    navShiftNorm = round3(navShiftDistPx / diag);
  }

  // Nav item shifts
  const navKeys = Array.from(
    new Set([...Object.keys(before.navItems), ...Object.keys(after.navItems)])
  );
  const navItemDeltas: ElementShiftDetail[] = navKeys.map(key => {
    const b = before.navItems[key];
    const a = after.navItems[key];
    if (b && a) {
      const dx = round1(a.cx - b.cx);
      const dy = round1(a.cy - b.cy);
      return {
        key,
        status: 'matched',
        beforeX: b.x,
        beforeY: b.y,
        afterX: a.x,
        afterY: a.y,
        dxPx: dx,
        dyPx: dy,
        distPx: round1(Math.hypot(dx, dy)),
        areaRatio: b.area > 0 ? round3(a.area / b.area) : null,
        opacityAfter: a.opacity
      };
    }
    if (b && !a) {
      return {
        key,
        status: 'hidden',
        beforeX: b.x,
        beforeY: b.y,
        afterX: null,
        afterY: null,
        dxPx: null,
        dyPx: null,
        distPx: null,
        areaRatio: null,
        opacityAfter: null
      };
    }
    return {
      key,
      status: 'added',
      beforeX: null,
      beforeY: null,
      afterX: a?.x ?? null,
      afterY: a?.y ?? null,
      dxPx: null,
      dyPx: null,
      distPx: null,
      areaRatio: null,
      opacityAfter: a?.opacity ?? null
    };
  });

  const matchedNavDists = navItemDeltas
    .map(d => d.distPx)
    .filter((v): v is number => v !== null);
  const navItemMeanShiftPx =
    matchedNavDists.length > 0
      ? round1(matchedNavDists.reduce((s, v) => s + v, 0) / matchedNavDists.length)
      : null;

  // Work item shifts & occlusion
  const itemKeys = Array.from(
    new Set([
      ...before.expectedItemIds,
      ...after.expectedItemIds,
      ...Object.keys(before.workItems),
      ...Object.keys(after.workItems)
    ])
  );

  const workItemDeltas: ElementShiftDetail[] = itemKeys.map(key => {
    const b = before.workItems[key];
    const a = after.workItems[key];
    if (b && a) {
      const dx = round1(a.x - b.x);
      const dy = round1(a.y - b.y);
      return {
        key,
        status: 'matched',
        beforeX: b.x,
        beforeY: b.y,
        afterX: a.x,
        afterY: a.y,
        dxPx: dx,
        dyPx: dy,
        distPx: round1(Math.hypot(dx, dy)),
        areaRatio: b.area > 0 ? round3(a.area / b.area) : null,
        opacityAfter: a.opacity
      };
    }
    if (b && !a) {
      return {
        key,
        status: 'hidden',
        beforeX: b.x,
        beforeY: b.y,
        afterX: null,
        afterY: null,
        dxPx: null,
        dyPx: null,
        distPx: null,
        areaRatio: null,
        opacityAfter: null
      };
    }
    return {
      key,
      status: 'added',
      beforeX: null,
      beforeY: null,
      afterX: a?.x ?? null,
      afterY: a?.y ?? null,
      dxPx: null,
      dyPx: null,
      distPx: null,
      areaRatio: null,
      opacityAfter: a?.opacity ?? null
    };
  });

  const matchedItems = workItemDeltas.filter(d => d.status === 'matched');
  const meanItemShiftPx =
    matchedItems.length > 0
      ? round1(matchedItems.reduce((s, d) => s + (d.distPx ?? 0), 0) / matchedItems.length)
      : null;
  const meanItemShiftDyPx =
    matchedItems.length > 0
      ? round1(matchedItems.reduce((s, d) => s + (d.dyPx ?? 0), 0) / matchedItems.length)
      : null;
  const maxItemShiftPx =
    matchedItems.length > 0
      ? round1(Math.max(...matchedItems.map(d => d.distPx ?? 0)))
      : null;
  const areaRatios = matchedItems
    .map(d => d.areaRatio)
    .filter((v): v is number => v !== null);
  const meanItemAreaRatio =
    areaRatios.length > 0
      ? round3(areaRatios.reduce((s, v) => s + v, 0) / areaRatios.length)
      : null;

  // 2. Alignment Graph Diff (Walsh et al., 2020)
  const navRelationChanged = before.navToListRelation !== after.navToListRelation;
  const beforeEdgeMap = new Map(
    before.itemAlignmentEdges.map(e => [`${e.from}::${e.to}`, e.relation])
  );
  const afterEdgeMap = new Map(
    after.itemAlignmentEdges.map(e => [`${e.from}::${e.to}`, e.relation])
  );
  const allEdgeKeys = Array.from(new Set([...beforeEdgeMap.keys(), ...afterEdgeMap.keys()]));
  let alignmentChangedEdges = 0;
  for (const ek of allEdgeKeys) {
    if (beforeEdgeMap.get(ek) !== afterEdgeMap.get(ek)) {
      alignmentChangedEdges += 1;
    }
  }
  const alignmentTotalEdges = allEdgeKeys.length;
  const alignmentChangeRatio =
    alignmentTotalEdges > 0 ? round3(alignmentChangedEdges / alignmentTotalEdges) : 0;

  // 3. Visibility / Occlusion
  const beforeVisibleKeys = Object.keys(before.workItems);
  const hiddenItemCount = beforeVisibleKeys.filter(k => !after.workItems[k]).length;
  const hiddenItemRatio =
    beforeVisibleKeys.length > 0 ? round3(hiddenItemCount / beforeVisibleKeys.length) : 0;

  const outOfViewportAddedCount = beforeVisibleKeys.filter(k => {
    const b = before.workItems[k];
    const a = after.workItems[k];
    return b.visibleInViewport && a && !a.visibleInViewport;
  }).length;

  return {
    beforeUiId: before.uiId,
    afterUiId: after.uiId,
    sameDomain: before.activeDomain === after.activeDomain,
    viewportWidth: after.viewportWidth,
    viewportHeight: after.viewportHeight,
    navShiftDxPx,
    navShiftDyPx,
    navShiftDistPx,
    navShiftNorm,
    navItemMeanShiftPx,
    meanItemShiftPx,
    meanItemShiftDyPx,
    maxItemShiftPx,
    meanItemAreaRatio,
    navToListBefore: before.navToListRelation,
    navToListAfter: after.navToListRelation,
    navRelationChanged,
    alignmentChangedEdges,
    alignmentTotalEdges,
    alignmentChangeRatio,
    visibleItemsBefore: before.visibleItemCount,
    visibleItemsAfter: after.visibleItemCount,
    hiddenItemCount,
    hiddenItemRatio,
    outOfViewportAddedCount,
    minItemOpacityBefore: before.minItemOpacity,
    minItemOpacityAfter: after.minItemOpacity,
    backdropBlurBeforePx: before.maxBackdropBlurPx,
    backdropBlurAfterPx: after.maxBackdropBlurPx,
    visualSpotAdded: !before.hasSpotHighlight && after.hasSpotHighlight,
    bannerInserted: !before.hasBannerInsert && after.hasBannerInsert,
    navItemDeltas,
    workItemDeltas
  };
}
