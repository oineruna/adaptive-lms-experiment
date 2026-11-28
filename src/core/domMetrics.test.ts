import { describe, expect, it } from 'vitest';
import {
  buildItemAlignmentEdges,
  computeDomDiff,
  computeRelativeRelation,
  parseBackdropBlurPx,
  type DomElementBox,
  type DomLayoutSnapshot
} from './domMetrics';

function makeBox(
  role: string,
  key: string,
  x: number,
  y: number,
  width: number,
  height: number,
  overrides: Partial<DomElementBox> = {}
): DomElementBox {
  return {
    role,
    key,
    x,
    y,
    width,
    height,
    cx: x + width / 2,
    cy: y + height / 2,
    area: width * height,
    visibleInViewport: y < 800,
    opacity: 1,
    backdropBlurPx: 0,
    borderWidthPx: 1,
    backgroundColor: 'rgb(255, 255, 255)',
    borderColor: 'rgb(228, 228, 231)',
    isSpotted: false,
    ...overrides
  };
}

function makeSnapshot(
  uiId: DomLayoutSnapshot['uiId'],
  nav: DomElementBox,
  list: DomElementBox,
  workItems: Record<string, DomElementBox>,
  extra: Partial<DomLayoutSnapshot> = {}
): DomLayoutSnapshot {
  const keys = ['i1', 'i2', 'i3', 'i4'];
  return {
    uiId,
    activeDomain: 'submissions',
    capturedAtIso: '2026-11-28T00:00:00.000Z',
    viewportWidth: 1280,
    viewportHeight: 800,
    viewportDiagonal: 1509.4,
    expectedItemIds: keys,
    navContainer: nav,
    listContainer: list,
    navItems: { submissions: makeBox('nav-item', 'submissions', nav.x + 12, nav.y + 20, 120, 36) },
    workItems,
    navToListRelation: computeRelativeRelation(nav, list).relation,
    itemAlignmentEdges: buildItemAlignmentEdges(keys, workItems),
    visibleItemCount: Object.keys(workItems).length,
    inViewportItemCount: Object.values(workItems).filter(b => b.visibleInViewport).length,
    minItemOpacity: Math.min(...Object.values(workItems).map(b => b.opacity)),
    maxBackdropBlurPx: Math.max(nav.backdropBlurPx, ...Object.values(workItems).map(b => b.backdropBlurPx)),
    hasSpotHighlight: Object.values(workItems).some(b => b.isSpotted),
    hasBannerInsert: false,
    ...extra
  };
}

describe('DOM Snapshot & Alignment Graph Diff Engine', () => {
  it('detects L/A relative layout relations and edge alignments', () => {
    const leftNav = makeBox('nav-container', 'nav', 0, 0, 240, 800);
    const topNav = makeBox('nav-container', 'nav', 0, 0, 1280, 72);
    const mainRight = makeBox('list-container', 'list', 260, 0, 1020, 800);
    const mainBelow = makeBox('list-container', 'list', 40, 96, 1200, 700);

    expect(computeRelativeRelation(leftNav, mainRight).relation).toBe('L');
    expect(computeRelativeRelation(topNav, mainBelow).relation).toBe('A');
    expect(parseBackdropBlurPx('blur(16px)')).toBe(16);
    expect(parseBackdropBlurPx('none')).toBe(0);
  });

  it('quantifies layout shift (U00 -> U11), occlusion (U00 -> U13), and 0px visual dimming (U00 -> U24)', () => {
    const baseNav = makeBox('nav-container', 'nav', 0, 0, 240, 800);
    const baseList = makeBox('list-container', 'list', 260, 100, 980, 620);
    const baseItems: Record<string, DomElementBox> = {
      i1: makeBox('work-item', 'i1', 260, 120, 460, 140),
      i2: makeBox('work-item', 'i2', 740, 120, 460, 140),
      i3: makeBox('work-item', 'i3', 260, 280, 460, 140),
      i4: makeBox('work-item', 'i4', 740, 280, 460, 140)
    };
    const sU00 = makeSnapshot('u00', baseNav, baseList, baseItems);

    // U11: top nav + banner pushes cards down by +140px
    const u11Nav = makeBox('nav-container', 'nav', 0, 0, 1280, 64);
    const u11List = makeBox('list-container', 'list', 80, 240, 1120, 560);
    const u11Items: Record<string, DomElementBox> = {
      i1: makeBox('work-item', 'i1', 260, 260, 460, 140),
      i2: makeBox('work-item', 'i2', 740, 260, 460, 140),
      i3: makeBox('work-item', 'i3', 260, 420, 460, 140),
      i4: makeBox('work-item', 'i4', 740, 420, 460, 140)
    };
    const sU11 = makeSnapshot('u11', u11Nav, u11List, u11Items, { hasBannerInsert: true });

    const diffU11 = computeDomDiff(sU00, sU11);
    expect(diffU11.navToListBefore).toBe('L');
    expect(diffU11.navToListAfter).toBe('A');
    expect(diffU11.navRelationChanged).toBe(true);
    expect(diffU11.meanItemShiftDyPx).toBe(140);
    expect(diffU11.bannerInserted).toBe(true);
    expect(diffU11.hiddenItemRatio).toBe(0);

    // U13: hides 3 of 4 items (75% occlusion)
    const sU13 = makeSnapshot(
      'u13',
      u11Nav,
      u11List,
      { i1: makeBox('work-item', 'i1', 120, 160, 960, 140) }
    );
    const diffU13 = computeDomDiff(sU00, sU13);
    expect(diffU13.visibleItemsBefore).toBe(4);
    expect(diffU13.visibleItemsAfter).toBe(1);
    expect(diffU13.hiddenItemCount).toBe(3);
    expect(diffU13.hiddenItemRatio).toBe(0.75);

    // U24: 0px move, non-target opacity drops to 0.45
    const u24Items: Record<string, DomElementBox> = {
      i1: makeBox('work-item', 'i1', 260, 120, 460, 140, { opacity: 1, isSpotted: true }),
      i2: makeBox('work-item', 'i2', 740, 120, 460, 140, { opacity: 0.45 }),
      i3: makeBox('work-item', 'i3', 260, 280, 460, 140, { opacity: 0.45 }),
      i4: makeBox('work-item', 'i4', 740, 280, 460, 140, { opacity: 0.45 })
    };
    const sU24 = makeSnapshot('u24', baseNav, baseList, u24Items);
    const diffU24 = computeDomDiff(sU00, sU24);
    expect(diffU24.navShiftDistPx).toBe(0);
    expect(diffU24.meanItemShiftPx).toBe(0);
    expect(diffU24.alignmentChangeRatio).toBe(0);
    expect(diffU24.minItemOpacityAfter).toBe(0.45);
    expect(diffU24.visualSpotAdded).toBe(true);
  });
});
