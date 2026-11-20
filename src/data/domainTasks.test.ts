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
  it('defines 21 non-duplicate platform-authentic & AI-original UIs and 5 domain areas', () => {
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
      'u25'
    ];

    expect(UI_CATALOG).toHaveLength(21);
    expect(UI_CATALOG.map(u => u.id)).toEqual(expected);

    for (const spec of UI_CATALOG) {
      expect(UI_CATALOG_MAP[spec.id]).toBe(spec);
      expect(spec.brandTitle.length).toBeGreaterThan(0);
      expect(spec.summary.length).toBeGreaterThan(0);
      expect(spec.rationale.length).toBeGreaterThan(0);
      expect(spec.addedReason.length).toBeGreaterThan(0);
    }
  });

  it('builds 5 active + 1 archived items and guarantees targetOption !== currentOption', () => {
    for (let slot = 0; slot < 30; slot++) {
      const mission = buildMissionForSlot('repro-seed', slot);
      expect(mission.targetItemId).not.toBe(mission.decoyItemId);

      const items = buildItemsForDomain(mission, mission.domain, `items-${slot}`);
      expect(items).toHaveLength(6);
      const archived = items.filter(i => i.isArchived);
      const active = items.filter(i => !i.isArchived);
      expect(archived).toHaveLength(1);
      expect(active).toHaveLength(5);

      const targetItem = active.find(i => i.id === mission.targetItemId);
      expect(targetItem).toBeDefined();
      expect(targetItem?.options).toContain(mission.targetOption);
      expect(mission.targetOption).not.toBe(targetItem?.currentOption);
    }
  });

  it('never recommends an archived 2025 item during off-target browsing or Miss trials', () => {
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
      expect(buildAllItemsSnapshot(mission, `snap-${slot}`)).toHaveLength(30);
    }
  });
});
