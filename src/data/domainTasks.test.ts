import { describe, expect, it } from 'vitest';
import {
  buildAllItemsSnapshot,
  buildItemsForDomain,
  buildMissionForSlot,
  pickCandidateItem
} from './domainTasks';
import { DOMAIN_AREAS, UI_CATALOG, UI_CATALOG_MAP } from './uiCatalog';
import type { DomainAreaId, UiVariantId } from '../types/experiment';

describe('UI Catalog & Domain Tasks', () => {
  it('defines 30 non-duplicate platform-authentic & remixed UIs and 5 domain areas', () => {
    expect(DOMAIN_AREAS).toHaveLength(5);
    const expected: UiVariantId[] = [
      'u00',
      'u01',
      'u02',
      'u03',
      'u04',
      'u05',
      'u06',
      'u07',
      'u08',
      'u09',
      'u11',
      'u12',
      'u13',
      'u15',
      'u16',
      'u17',
      'u19',
      'u20',
      'u22',
      'u24',
      'u25',
      'u26',
      'u27',
      'u28',
      'u29',
      'u30',
      'u31',
      'u32',
      'u33',
      'u34'
    ];

    expect(UI_CATALOG).toHaveLength(30);
    expect(UI_CATALOG.map(u => u.id)).toEqual(expected);

    for (const spec of UI_CATALOG) {
      expect(UI_CATALOG_MAP[spec.id]).toBe(spec);
      expect(spec.brandTitle.length).toBeGreaterThan(0);
      expect(spec.summary.length).toBeGreaterThan(0);
      expect(spec.rationale.length).toBeGreaterThan(0);
      expect(spec.addedReason.length).toBeGreaterThan(0);
    }
  });

  it('builds Mix-A 3-type tasks (compare-pick, slot-match, open-branch) with 8 distinct active items and unique judgment cues', () => {
    for (let slot = 0; slot < 30; slot++) {
      const mission = buildMissionForSlot('repro-seed', slot);
      expect(mission.targetItemId).not.toBe(mission.decoyItemId);
      expect(mission.fullInstruction).not.toContain('2025年度');
      expect(mission.fullInstruction).not.toContain('2026年度');
      expect(['compare-pick', 'slot-match', 'open-branch']).toContain(mission.taskType);

      const items = buildItemsForDomain(mission, mission.domain, `items-${slot}`);
      expect(items).toHaveLength(8);
      expect(items.filter(i => i.isArchived)).toHaveLength(0);
      expect(new Set(items.map(i => i.title)).size).toBe(8);
      expect(new Set(items.map(i => i.statusLabel)).size).toBe(1);

      const targetItem = items.find(i => i.id === mission.targetItemId);
      expect(targetItem).toBeDefined();
      expect(targetItem?.options).toContain(mission.targetOption);
      expect(mission.targetOption).not.toBe(targetItem?.currentOption);

      if (mission.taskType === 'compare-pick' || mission.taskType === 'slot-match') {
        expect(new Set(items.map(i => i.dateLabel)).size).toBe(8);
        expect(targetItem?.dateLabel).toBe(mission.targetDateLabel);
      } else if (mission.taskType === 'open-branch') {
        expect(targetItem?.description).toContain(mission.targetVerdict);
      }
    }
  });

  it('picks target on Hit and distinct decoy on Miss cleanly across all domains', () => {
    const domains: DomainAreaId[] = [
      'announcements',
      'courses',
      'submissions',
      'evaluations',
      'alerts'
    ];
    for (let slot = 0; slot < 20; slot++) {
      const mission = buildMissionForSlot('bias-guard', slot);
      for (const activeDomain of domains) {
        const items = buildItemsForDomain(mission, activeDomain, `guard-${slot}-${activeDomain}`);
        const hitCandidate = pickCandidateItem(items, mission, activeDomain, true);
        const missCandidate = pickCandidateItem(items, mission, activeDomain, false);

        expect(hitCandidate.isArchived).toBe(false);
        expect(missCandidate.isArchived).toBe(false);
        if (activeDomain === mission.domain) {
          expect(hitCandidate.id).toBe(mission.targetItemId);
          expect(missCandidate.id).toBe(mission.decoyItemId);
        }
      }
      expect(buildAllItemsSnapshot(mission, `snap-${slot}`)).toHaveLength(40);
    }
  });

  it('balances all 5 domains evenly across 12 blocks (36 trials) with 3 distinct domains per block and uniform 6-char titles', () => {
    const counts: Record<DomainAreaId, number> = {
      announcements: 0,
      courses: 0,
      submissions: 0,
      evaluations: 0,
      alerts: 0
    };
    for (let block = 0; block < 12; block++) {
      const blockDomains = new Set<DomainAreaId>();
      for (let t = 0; t < 3; t++) {
        const m = buildMissionForSlot('balance-test', block * 3 + t);
        counts[m.domain] += 1;
        blockDomains.add(m.domain);
      }
      expect(blockDomains.size).toBe(3);
    }
    expect(counts.announcements).toBe(7);
    expect(counts.courses).toBe(7);
    expect(counts.submissions).toBe(7);
    expect(counts.evaluations).toBe(7);
    expect(counts.alerts).toBe(8);

    const sampleAll = buildAllItemsSnapshot(buildMissionForSlot('len-check', 0), 'len-check');
    for (const item of sampleAll) {
      expect(item.title.length).toBe(6);
    }
  });

  it('places target item strictly inside the assigned targetRowZone (top 0-2, mid 3-4, bottom 5-7)', () => {
    const zones = [
      { zone: 'top' as const, range: [0, 1, 2] },
      { zone: 'mid' as const, range: [3, 4] },
      { zone: 'bottom' as const, range: [5, 6, 7] }
    ];
    for (let slot = 0; slot < 15; slot++) {
      for (const { zone, range } of zones) {
        const mission = buildMissionForSlot('zone-check', slot, undefined, zone);
        const items = buildItemsForDomain(mission, mission.domain, `zone-items-${slot}-${zone}`);
        const idx = items.findIndex(i => i.id === mission.targetItemId);
        expect(range).toContain(idx);
      }
    }
  });
});
