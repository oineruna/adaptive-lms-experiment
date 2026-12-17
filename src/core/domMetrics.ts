import type { DomainAreaId, UiVariantId } from '../types/experiment';

export type RelativeDir = 'L' | 'R' | 'A' | 'B' | 'OVERLAP' | 'MISSING';
export type ParentChildAlignAttr = 'LJ' | 'CJ' | 'RJ' | 'TJ' | 'MJ' | 'BJ';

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
  borderRadiusPx: number;
  fontSizePx: number;
  hasBoxShadow: boolean;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  contrastRatio: number | null;
  isSpotted: boolean;
}

export interface AlignmentEdge {
  from: string;
  to: string;
  relation: RelativeDir;
  alignedEdges: string[];
}

export interface CompactAlgNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  visibleInViewport: boolean;
  opacity: number;
  parentAlign: ParentChildAlignAttr[];
}

export interface CompactAlignmentGraph {
  viewport: { w: number; h: number };
  navToList: { relation: RelativeDir; alignedEdges: string[] };
  nodes: CompactAlgNode[];
  siblingEdges: AlignmentEdge[];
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
  // Alignment Graph (Walsh et al., 2020)
  navToListRelation: RelativeDir;
  navToListAlignedEdges: string[];
  navParentAlign: ParentChildAlignAttr[];
  listParentAlign: ParentChildAlignAttr[];
  itemParentAligns: Record<string, ParentChildAlignAttr[]>;
  itemAlignmentEdges: AlignmentEdge[];
  // Self DOM & Visual Surface Features
  visibleItemCount: number;
  inViewportItemCount: number;
  interactiveElementCount: number;
  navAreaRatio: number;
  listAreaRatio: number;
  listColumnCount: number;
  meanItemWidthPx: number;
  meanItemHeightPx: number;
  meanItemAreaPx2: number;
  meanItemAreaNorm: number;
  meanFontSizePx: number;
  meanBorderWidthPx: number;
  meanBorderRadiusPx: number;
  shadowedItemRatio: number;
  meanItemContrastRatio: number | null;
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
  meanItemShiftNorm: number | null;
  meanItemShiftDyPx: number | null;
  maxItemShiftPx: number | null;
  meanItemAreaRatio: number | null;
  // 2. Alignment Graph (Walsh et al., 2020: Sibling L/R/A/B, Edge LE/RE/TE/BE, Parent-Child LJ/CJ/RJ/TJ/MJ/BJ)
  navToListBefore: RelativeDir;
  navToListAfter: RelativeDir;
  navRelationChanged: boolean;
  alignmentChangedEdges: number;
  alignmentTotalEdges: number;
  alignmentChangeRatio: number;
  alignmentEdgeChangedCount: number;
  alignmentEdgeChangeRatio: number;
  parentChildAlignChangedCount: number;
  parentChildAlignTotalCount: number;
  parentChildAlignChangeRatio: number;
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

function round4(val: number): number {
  return Math.round(val * 10000) / 10000;
}

export function parseBackdropBlurPx(raw: string | null | undefined): number {
  if (!raw || raw === 'none') return 0;
  const match = raw.match(/blur\(\s*([\d.]+)px\s*\)/i);
  return match ? Number.parseFloat(match[1]) || 0 : 0;
}

interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function linearToSrgbByte(c: number): number {
  const clamped = clamp01(c);
  const s = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return Math.round(clamp01(s) * 255);
}

function parseAlphaToken(token: string | undefined): number {
  if (token === undefined) return 1;
  const trimmed = token.trim();
  const val = trimmed.endsWith('%')
    ? Number.parseFloat(trimmed) / 100
    : Number.parseFloat(trimmed);
  return clamp01(Number.isNaN(val) ? 1 : val);
}

function parseOklabToRgba(L: number, a: number, b: number, alpha: number): RgbaColor {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return {
    r: linearToSrgbByte(rLin),
    g: linearToSrgbByte(gLin),
    b: linearToSrgbByte(bLin),
    a: clamp01(alpha)
  };
}

export function parseCssColor(raw: string | null | undefined): RgbaColor | null {
  if (!raw) return null;
  const s = raw.trim().toLowerCase();
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };

  // rgb() / rgba()
  const rgbMatch = s.match(
    /^rgba?\(\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/
  );
  if (rgbMatch) {
    const parseCh = (tok: string) =>
      Math.max(
        0,
        Math.min(255, tok.endsWith('%') ? (Number.parseFloat(tok) / 100) * 255 : Number.parseFloat(tok))
      );
    return {
      r: parseCh(rgbMatch[1]),
      g: parseCh(rgbMatch[2]),
      b: parseCh(rgbMatch[3]),
      a: parseAlphaToken(rgbMatch[4])
    };
  }

  // Tailwind v4 default: oklch(L C H / A)
  const oklchMatch = s.match(
    /^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.eE+-]+(?:deg|rad|grad|turn)?|none)(?:\s*\/\s*([\d.]+%?))?\s*\)$/
  );
  if (oklchMatch) {
    const L = oklchMatch[1].endsWith('%')
      ? Number.parseFloat(oklchMatch[1]) / 100
      : Number.parseFloat(oklchMatch[1]);
    const C = oklchMatch[2].endsWith('%')
      ? (Number.parseFloat(oklchMatch[2]) / 100) * 0.4
      : Number.parseFloat(oklchMatch[2]);
    let hueRad = 0;
    const hTok = oklchMatch[3];
    if (hTok !== 'none') {
      if (hTok.endsWith('rad')) hueRad = Number.parseFloat(hTok);
      else if (hTok.endsWith('turn')) hueRad = Number.parseFloat(hTok) * Math.PI * 2;
      else if (hTok.endsWith('grad')) hueRad = (Number.parseFloat(hTok) * Math.PI) / 200;
      else hueRad = (Number.parseFloat(hTok) * Math.PI) / 180;
    }
    return parseOklabToRgba(L, C * Math.cos(hueRad), C * Math.sin(hueRad), parseAlphaToken(oklchMatch[4]));
  }

  // oklab(L a b / A)
  const oklabMatch = s.match(
    /^oklab\(\s*([\d.]+%?)\s+([\d.eE+-]+%?)\s+([\d.eE+-]+%?)(?:\s*\/\s*([\d.]+%?))?\s*\)$/
  );
  if (oklabMatch) {
    const L = oklabMatch[1].endsWith('%')
      ? Number.parseFloat(oklabMatch[1]) / 100
      : Number.parseFloat(oklabMatch[1]);
    const a = oklabMatch[2].endsWith('%')
      ? (Number.parseFloat(oklabMatch[2]) / 100) * 0.4
      : Number.parseFloat(oklabMatch[2]);
    const b = oklabMatch[3].endsWith('%')
      ? (Number.parseFloat(oklabMatch[3]) / 100) * 0.4
      : Number.parseFloat(oklabMatch[3]);
    return parseOklabToRgba(L, a, b, parseAlphaToken(oklabMatch[4]));
  }

  // CSS Color 4: color(srgb r g b / a)
  const srgbMatch = s.match(
    /^color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/
  );
  if (srgbMatch) {
    return {
      r: Math.round(clamp01(Number.parseFloat(srgbMatch[1])) * 255),
      g: Math.round(clamp01(Number.parseFloat(srgbMatch[2])) * 255),
      b: Math.round(clamp01(Number.parseFloat(srgbMatch[3])) * 255),
      a: parseAlphaToken(srgbMatch[4])
    };
  }

  return null;
}

function compositeOver(fg: RgbaColor, bg: RgbaColor): RgbaColor {
  const alpha = fg.a;
  return {
    r: fg.r * alpha + bg.r * (1 - alpha),
    g: fg.g * alpha + bg.g * (1 - alpha),
    b: fg.b * alpha + bg.b * (1 - alpha),
    a: 1
  };
}

function relativeLuminance(c: RgbaColor): number {
  const chan = [c.r, c.g, c.b].map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * chan[0] + 0.7152 * chan[1] + 0.0722 * chan[2];
}

export function computeWcagContrastRatio(
  fgCss: string | null | undefined,
  bgCss: string | null | undefined,
  fallbackBg: RgbaColor = { r: 255, g: 255, b: 255, a: 1 }
): number | null {
  const fgRaw = parseCssColor(fgCss);
  if (!fgRaw) return null;
  const bgRaw = parseCssColor(bgCss);
  const effectiveBg = bgRaw ? (bgRaw.a < 1 ? compositeOver(bgRaw, fallbackBg) : bgRaw) : fallbackBg;
  const effectiveFg = fgRaw.a < 1 ? compositeOver(fgRaw, effectiveBg) : fgRaw;
  const l1 = relativeLuminance(effectiveFg);
  const l2 = relativeLuminance(effectiveBg);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return round1((bright + 0.05) / (dark + 0.05));
}

function resolveEffectiveBackground(el: Element): RgbaColor {
  const layers: RgbaColor[] = [];
  let cur: Element | null = el;
  while (cur && layers.length < 8) {
    const parsed = parseCssColor(window.getComputedStyle(cur).backgroundColor);
    if (parsed && parsed.a > 0) {
      layers.push(parsed);
      if (parsed.a >= 0.99) break;
    }
    cur = cur.parentElement;
  }
  let acc: RgbaColor = { r: 255, g: 255, b: 255, a: 1 };
  for (let i = layers.length - 1; i >= 0; i -= 1) {
    acc = compositeOver(layers[i], acc);
  }
  return acc;
}

export function computeParentChildAlignment(
  parent: Pick<DomElementBox, 'x' | 'y' | 'width' | 'height' | 'cx' | 'cy'> | null,
  child: Pick<DomElementBox, 'x' | 'y' | 'width' | 'height' | 'cx' | 'cy'> | null,
  tolerancePx = 10
): ParentChildAlignAttr[] {
  if (!parent || !child) return [];
  const attrs: ParentChildAlignAttr[] = [];

  const leftGap = Math.abs(child.x - parent.x);
  const rightGap = Math.abs((parent.x + parent.width) - (child.x + child.width));
  const centerDiffX = Math.abs(child.cx - parent.cx);

  if (centerDiffX <= tolerancePx || Math.abs(leftGap - rightGap) <= tolerancePx) {
    attrs.push('CJ');
  } else if (leftGap < rightGap) {
    attrs.push('LJ');
  } else {
    attrs.push('RJ');
  }

  const topGap = Math.abs(child.y - parent.y);
  const bottomGap = Math.abs((parent.y + parent.height) - (child.y + child.height));
  const centerDiffY = Math.abs(child.cy - parent.cy);

  if (centerDiffY <= tolerancePx || Math.abs(topGap - bottomGap) <= tolerancePx) {
    attrs.push('MJ');
  } else if (topGap < bottomGap) {
    attrs.push('TJ');
  } else {
    attrs.push('BJ');
  }

  return attrs;
}

export function estimateListColumnCount(
  boxes: Array<Pick<DomElementBox, 'y' | 'height'>>,
  rowTolerancePx = 18
): number {
  if (boxes.length === 0) return 0;
  const sorted = [...boxes].sort((a, b) => a.y - b.y);
  const rows: number[][] = [];
  for (const b of sorted) {
    const existing = rows.find(r => Math.abs(r[0] - b.y) <= rowTolerancePx);
    if (existing) {
      existing.push(b.y);
    } else {
      rows.push([b.y]);
    }
  }
  return Math.max(...rows.map(r => r.length));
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
  const borderWidthPx =
    Math.max(
      Number.parseFloat(style.borderTopWidth || '0') || 0,
      Number.parseFloat(style.borderBottomWidth || '0') || 0,
      Number.parseFloat(style.borderLeftWidth || '0') || 0
    );
  const borderRadiusPx = Number.parseFloat(style.borderTopLeftRadius || '0') || 0;

  // 見出しまたは最大フォントサイズの直接テキスト要素を代表タイポグラフィ・文字色として取得
  let titleEl: Element = el.querySelector('h1, h2, h3, strong') ?? el;
  let fontSizePx = Number.parseFloat(window.getComputedStyle(titleEl).fontSize || style.fontSize || '15') || 15;
  el.querySelectorAll('h1, h2, h3, h4, strong, span, div, p').forEach(node => {
    const hasDirectText = Array.from(node.childNodes).some(
      ch => ch.nodeType === 3 && (ch.textContent?.trim().length ?? 0) >= 2
    );
    if (!hasDirectText) return;
    const fs = Number.parseFloat(window.getComputedStyle(node).fontSize || '0') || 0;
    if (fs > fontSizePx) {
      fontSizePx = fs;
      titleEl = node;
    }
  });
  const headingStyle = window.getComputedStyle(titleEl);
  const textColor = headingStyle.color || style.color || '';
  const hasBoxShadow = Boolean(style.boxShadow && style.boxShadow !== 'none');

  const effectiveBg = resolveEffectiveBackground(el);
  const contrastRatio = computeWcagContrastRatio(textColor, undefined, effectiveBg);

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
    borderRadiusPx: round1(Math.min(999, borderRadiusPx)),
    fontSizePx: round1(fontSizePx),
    hasBoxShadow,
    backgroundColor: style.backgroundColor || '',
    borderColor: style.borderTopColor || '',
    textColor,
    contrastRatio,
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

function countVisibleInteractiveElements(root: ParentNode): number {
  const selector =
    'button, a[href], input, select, textarea, [role="button"], [role="radio"], [role="tab"]';
  let count = 0;
  root.querySelectorAll(selector).forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0.5 || rect.height <= 0.5) return;
    const st = window.getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden') return;
    count += 1;
  });
  return count;
}

export function buildCompactAlignmentGraph(snap: DomLayoutSnapshot): CompactAlignmentGraph {
  const nodes: CompactAlgNode[] = [];
  if (snap.navContainer) {
    nodes.push({
      id: 'nav',
      x: snap.navContainer.x,
      y: snap.navContainer.y,
      w: snap.navContainer.width,
      h: snap.navContainer.height,
      visibleInViewport: snap.navContainer.visibleInViewport,
      opacity: snap.navContainer.opacity,
      parentAlign: snap.navParentAlign
    });
  }
  if (snap.listContainer) {
    nodes.push({
      id: 'list',
      x: snap.listContainer.x,
      y: snap.listContainer.y,
      w: snap.listContainer.width,
      h: snap.listContainer.height,
      visibleInViewport: snap.listContainer.visibleInViewport,
      opacity: snap.listContainer.opacity,
      parentAlign: snap.listParentAlign
    });
  }
  for (const key of snap.expectedItemIds) {
    const box = snap.workItems[key];
    if (!box) continue;
    nodes.push({
      id: key,
      x: box.x,
      y: box.y,
      w: box.width,
      h: box.height,
      visibleInViewport: box.visibleInViewport,
      opacity: box.opacity,
      parentAlign: snap.itemParentAligns[key] ?? []
    });
  }
  return {
    viewport: { w: snap.viewportWidth, h: snap.viewportHeight },
    navToList: {
      relation: snap.navToListRelation,
      alignedEdges: snap.navToListAlignedEdges
    },
    nodes,
    siblingEdges: snap.itemAlignmentEdges
  };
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
  const viewportArea = Math.max(1, viewportWidth * viewportHeight);
  const viewportBox = {
    x: 0,
    y: 0,
    width: viewportWidth,
    height: viewportHeight,
    cx: viewportWidth / 2,
    cy: viewportHeight / 2
  };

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

  const navToList = computeRelativeRelation(navContainer, listContainer);
  const itemKeys = expectedItemIds.length > 0 ? expectedItemIds : Object.keys(workItems);
  const itemAlignmentEdges = buildItemAlignmentEdges(itemKeys, workItems);

  const navParentAlign = computeParentChildAlignment(viewportBox, navContainer);
  const listParentAlign = computeParentChildAlignment(viewportBox, listContainer);
  const itemParentAligns: Record<string, ParentChildAlignAttr[]> = {};
  for (const key of itemKeys) {
    const box = workItems[key];
    if (box) {
      itemParentAligns[key] = computeParentChildAlignment(listContainer ?? viewportBox, box);
    }
  }

  const visibleBoxes = Object.values(workItems);
  const visibleItemCount = visibleBoxes.length;
  const inViewportItemCount = visibleBoxes.filter(b => b.visibleInViewport).length;
  const interactiveElementCount = countVisibleInteractiveElements(root);

  const navAreaRatio = navContainer ? round4(navContainer.area / viewportArea) : 0;
  const listAreaRatio = listContainer ? round4(listContainer.area / viewportArea) : 0;
  const listColumnCount = estimateListColumnCount(visibleBoxes);

  const mean = (vals: number[]) =>
    vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;

  const meanItemWidthPx = round1(mean(visibleBoxes.map(b => b.width)));
  const meanItemHeightPx = round1(mean(visibleBoxes.map(b => b.height)));
  const meanItemAreaPx2 = Math.round(mean(visibleBoxes.map(b => b.area)));
  const meanItemAreaNorm = round4(meanItemAreaPx2 / viewportArea);
  const meanFontSizePx = round1(mean(visibleBoxes.map(b => b.fontSizePx)));
  const meanBorderWidthPx = round1(mean(visibleBoxes.map(b => b.borderWidthPx)));
  const meanBorderRadiusPx = round1(mean(visibleBoxes.map(b => b.borderRadiusPx)));
  const shadowedItemRatio =
    visibleBoxes.length > 0
      ? round3(visibleBoxes.filter(b => b.hasBoxShadow).length / visibleBoxes.length)
      : 0;
  const contrastVals = visibleBoxes
    .map(b => b.contrastRatio)
    .filter((v): v is number => v !== null);
  const meanItemContrastRatio = contrastVals.length > 0 ? round1(mean(contrastVals)) : null;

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
    navToListRelation: navToList.relation,
    navToListAlignedEdges: navToList.alignedEdges,
    navParentAlign,
    listParentAlign,
    itemParentAligns,
    itemAlignmentEdges,
    visibleItemCount,
    inViewportItemCount,
    interactiveElementCount,
    navAreaRatio,
    listAreaRatio,
    listColumnCount,
    meanItemWidthPx,
    meanItemHeightPx,
    meanItemAreaPx2,
    meanItemAreaNorm,
    meanFontSizePx,
    meanBorderWidthPx,
    meanBorderRadiusPx,
    shadowedItemRatio,
    meanItemContrastRatio,
    minItemOpacity: round3(minItemOpacity),
    maxBackdropBlurPx: round1(maxBackdropBlurPx),
    hasSpotHighlight,
    hasBannerInsert: Boolean(bannerEl)
  };
}

function edgeSignature(edge: AlignmentEdge | undefined): string {
  if (!edge) return 'MISSING';
  return `${edge.relation}|${[...edge.alignedEdges].sort().join(',')}`;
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
  const meanItemShiftNorm = meanItemShiftPx !== null ? round3(meanItemShiftPx / diag) : null;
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
    before.itemAlignmentEdges.map(e => [`${e.from}::${e.to}`, e])
  );
  const afterEdgeMap = new Map(
    after.itemAlignmentEdges.map(e => [`${e.from}::${e.to}`, e])
  );
  const allEdgeKeys = Array.from(new Set([...beforeEdgeMap.keys(), ...afterEdgeMap.keys()]));
  let alignmentChangedEdges = 0;
  let alignmentEdgeChangedCount = 0;
  for (const ek of allEdgeKeys) {
    const be = beforeEdgeMap.get(ek);
    const ae = afterEdgeMap.get(ek);
    if (be?.relation !== ae?.relation) {
      alignmentChangedEdges += 1;
    }
    if (edgeSignature(be) !== edgeSignature(ae)) {
      alignmentEdgeChangedCount += 1;
    }
  }
  const alignmentTotalEdges = allEdgeKeys.length;
  const alignmentChangeRatio =
    alignmentTotalEdges > 0 ? round3(alignmentChangedEdges / alignmentTotalEdges) : 0;
  const alignmentEdgeChangeRatio =
    alignmentTotalEdges > 0 ? round3(alignmentEdgeChangedCount / alignmentTotalEdges) : 0;

  // Parent-Child alignment diff (nav, list, and each work item)
  const pcPairs: Array<[string, string]> = [
    [
      [...(before.navParentAlign ?? [])].sort().join(','),
      [...(after.navParentAlign ?? [])].sort().join(',')
    ],
    [
      [...(before.listParentAlign ?? [])].sort().join(','),
      [...(after.listParentAlign ?? [])].sort().join(',')
    ]
  ];
  for (const k of itemKeys) {
    pcPairs.push([
      [...(before.itemParentAligns?.[k] ?? [])].sort().join(','),
      [...(after.itemParentAligns?.[k] ?? [])].sort().join(',')
    ]);
  }
  const parentChildAlignTotalCount = pcPairs.length;
  const parentChildAlignChangedCount = pcPairs.filter(([b, a]) => b !== a).length;
  const parentChildAlignChangeRatio =
    parentChildAlignTotalCount > 0
      ? round3(parentChildAlignChangedCount / parentChildAlignTotalCount)
      : 0;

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
    meanItemShiftNorm,
    meanItemShiftDyPx,
    maxItemShiftPx,
    meanItemAreaRatio,
    navToListBefore: before.navToListRelation,
    navToListAfter: after.navToListRelation,
    navRelationChanged,
    alignmentChangedEdges,
    alignmentTotalEdges,
    alignmentChangeRatio,
    alignmentEdgeChangedCount,
    alignmentEdgeChangeRatio,
    parentChildAlignChangedCount,
    parentChildAlignTotalCount,
    parentChildAlignChangeRatio,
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
