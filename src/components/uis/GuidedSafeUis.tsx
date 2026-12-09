import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Filter,
  Lock,
  Search
} from 'lucide-react';
import { DOMAIN_AREAS } from '../../data/uiCatalog';
import { pickCandidateItem } from '../../data/domainTasks';
import { domainIcon } from './CoreNavUis';
import { SharedDetailPanel } from './SharedDetailPanel';
import type { AdaptiveUiViewProps } from './types';
import type { DomainAreaId } from '../../types/experiment';

export const GuidedSafeUis: React.FC<AdaptiveUiViewProps> = ({
  uiId,
  chromeMode,
  activeDomain,
  items,
  allItems,
  mission,
  isHit,
  selectedItem,
  errorFeedback,
  onSelectDomain,
  onOpenItem,
  onBackToList,
  onSubmitOption
}) => {
  const areaDef = DOMAIN_AREAS.find(a => a.id === activeDomain) ?? DOMAIN_AREAS[0];
  const isNeutral = chromeMode === 'controlled-neutral';
  const allCandidate = pickCandidateItem(allItems, mission, mission.domain, isHit);

  // U20: 段階ウィザードステップ
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);

  // U22: ファセット絞り込みハブ
  const [facetDomain, setFacetDomain] = useState<DomainAreaId | 'all'>('all');
  const [hideArchived, setHideArchived] = useState<boolean>(false);
  const [facetQuery, setFacetQuery] = useState<string>('');

  const normalizedFacet = facetQuery.trim().toLowerCase();
  const filteredHub = useMemo(() => {
    return allItems.filter(item => {
      if (facetDomain !== 'all' && item.domain !== facetDomain) return false;
      if (hideArchived && item.isArchived) return false;
      if (
        normalizedFacet &&
        !item.title.toLowerCase().includes(normalizedFacet) &&
        !item.contextLabel.toLowerCase().includes(normalizedFacet) &&
        !item.dateLabel.toLowerCase().includes(normalizedFacet) &&
        !item.statusLabel.toLowerCase().includes(normalizedFacet)
      ) {
        return false;
      }
      return true;
    });
  }, [allItems, facetDomain, hideArchived, normalizedFacet]);

  // ------------------------------------------------------------------
  // U20：段階3ステップ誘導＋変更前後確認ガード（SafeStep：ディープフォレスト固有色）
  // ------------------------------------------------------------------
  if (uiId === 'u20') {
    const activeStep = selectedItem ? 3 : wizardStep;
    const brandName = 'SafeStep';
    const rootFont = isNeutral ? 'font-lms-standard' : 'font-ui-modern';

    return (
      <div className={`animate-stage-enter min-h-screen bg-[#f2f7f4] text-zinc-900 pb-4 ${rootFont}`}>
        <header className="sticky top-0 z-30 border-b-2 border-[#14532d] bg-white px-5 py-2.5">
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-2 justify-self-start">
              <Lock className="h-4 w-4 text-[#14532d]" aria-hidden="true" />
              <span className="text-base font-bold text-[#14532d]">{brandName}</span>
            </div>
            <nav aria-label="進捗ステップ" className="flex flex-wrap items-center justify-center gap-2 justify-self-center text-sm tabular-nums">
              {[
                { step: 1, label: '1. 領域を選ぶ' },
                { step: 2, label: '2. 項目を選ぶ' },
                { step: 3, label: '3. 詳細設定・保存' }
              ].map(s => {
                const current = activeStep === s.step;
                const done = activeStep > s.step;
                return (
                  <button
                    key={s.step}
                    type="button"
                    disabled={s.step === 3 && !selectedItem}
                    onClick={() => {
                      if (s.step === 1) {
                        onBackToList();
                        setWizardStep(1);
                      } else if (s.step === 2) {
                        onBackToList();
                        setWizardStep(2);
                      }
                    }}
                    className={`ui-control rounded-md px-3.5 py-1 font-semibold whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      current
                        ? 'bg-[#14532d] text-white'
                        : done
                          ? 'border border-green-300 bg-green-50 text-[#14532d]'
                          : 'border border-zinc-200 bg-white text-zinc-500'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </nav>
            <span className="hidden lg:inline-block justify-self-end text-sm text-zinc-600 whitespace-nowrap">
              3ステップ操作
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-6 py-4">
          {selectedItem ? (
            <SharedDetailPanel
              item={selectedItem}
              uiId={uiId}
              chromeMode={chromeMode}
              requireSafeConfirm={false}
              errorFeedback={errorFeedback}
              onBack={() => {
                onBackToList();
                setWizardStep(2);
              }}
              onSubmitOption={onSubmitOption}
            />
          ) : wizardStep === 1 ? (
            <section className="animate-panel-reveal space-y-5">
              <div>
                <h1 className="text-2xl font-bold text-zinc-950">Step 1：確認したい領域を選択してください</h1>
                <p className="text-sm text-zinc-600">
                  領域選択・項目選択・詳細設定の3ステップで順番に進めます．
                </p>
              </div>
              <div data-ui-role="nav-container" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {DOMAIN_AREAS.map(area => (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => {
                      onSelectDomain(area.id);
                      setWizardStep(2);
                    }}
                    className="ui-control flex items-center justify-between gap-4 rounded-xl border border-green-200/80 bg-white p-5 text-left hover:border-[#14532d] cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 rounded-lg bg-green-50 p-2.5 text-[#14532d]">
                        {domainIcon(area.id, 'h-5 w-5')}
                      </span>
                      <div>
                        <div className="text-base font-bold text-zinc-950">{area.label}</div>
                        <div className="text-sm text-zinc-600">{area.subtitle}</div>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-zinc-400 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section className="animate-panel-reveal space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-green-200 pb-2.5">
                <div className="flex flex-wrap items-baseline gap-3">
                  <h1 className="text-xl font-bold text-zinc-950">
                    Step 2：{areaDef.label}の項目を選択
                  </h1>
                  <span className="text-sm text-zinc-600">
                    対象項目を開くと Step 3 の設定画面へ進みます
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="ui-control rounded-md border border-zinc-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
                >
                  Step 1（領域選択）へ戻る
                </button>
              </div>
              <div data-ui-role="list-container" className="space-y-2.5">
                {items.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    data-ui-role="work-item"
                    data-ui-key={item.id}
                    onClick={() => onOpenItem(item)}
                    className={`ui-control flex w-full items-center justify-between gap-3 rounded-xl border px-5 py-3 text-left cursor-pointer ${
                      item.isArchived
                        ? 'border-zinc-200 bg-zinc-100 hover:border-zinc-400'
                        : 'border-zinc-200 bg-white hover:border-[#14532d]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="rounded bg-zinc-100 px-2 py-0.5 text-sm font-semibold text-zinc-700 whitespace-nowrap shrink-0">
                        {item.statusLabel}
                      </span>
                      <span className="text-[15px] font-bold text-zinc-950 whitespace-nowrap">
                        {item.title}
                      </span>
                      <span className="text-sm text-zinc-600 truncate">
                        {item.contextLabel} ・ 現在：{item.currentOption}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-zinc-900 whitespace-nowrap tabular-nums shrink-0">
                      <span>{item.dateLabel}</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U22：Airbnb / Explore 風 全30件横断タグハブ（FacetHub）
  // ------------------------------------------------------------------
  const domainLabelMap: Record<DomainAreaId, string> = {
    announcements: '教務連絡',
    courses: '受講科目',
    submissions: '提出物・課題',
    evaluations: '成績・講評',
    alerts: '通知受信'
  };

  return (
    <div
      className={`animate-stage-enter min-h-screen bg-[#fdf6f5] text-stone-900 pb-20 ${
        isNeutral ? 'font-lms-standard' : 'font-ui-modern'
      }`}
    >
      <header className="sticky top-0 z-30 border-b-2 border-[#be123c] bg-white px-6 py-4">
        <div className="mx-auto max-w-6xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Filter className="h-5 w-5 text-[#be123c]" aria-hidden="true" />
              <span className="text-lg font-bold text-[#be123c]">
                {isNeutral ? 'SearchHub' : 'FacetHub'}
              </span>
              <span className="text-sm text-stone-500">
                階層レス横断ビュー（{allItems.length}件フラット表示）
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenItem(allCandidate, { shortcut: true })}
              className="ui-control inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-4 py-1.5 text-sm font-bold text-[#9f1239] hover:border-[#be123c] whitespace-nowrap cursor-pointer"
            >
              <span>注目候補：{allCandidate.title}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {!selectedItem && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex flex-1 min-w-[240px] items-center gap-2 rounded-lg border border-rose-200 bg-rose-50/40 px-3.5 py-2">
                <Search className="h-4 w-4 text-[#be123c] shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={facetQuery}
                  onChange={e => setFacetQuery(e.target.value)}
                  placeholder="キーワードで全30件を絞り込み..."
                  className="w-full bg-transparent text-sm text-stone-900 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setFacetDomain('all')}
                  className={`ui-control rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    facetDomain === 'all' ? 'bg-[#be123c] text-white' : 'bg-stone-100 text-stone-700 hover:bg-rose-50'
                  }`}
                >
                  すべて ({allItems.length})
                </button>
                {DOMAIN_AREAS.map(area => (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => {
                      setFacetDomain(area.id);
                      onSelectDomain(area.id);
                    }}
                    className={`ui-control rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      facetDomain === area.id ? 'bg-[#be123c] text-white' : 'bg-stone-100 text-stone-700 hover:bg-rose-50'
                    }`}
                  >
                    {area.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setHideArchived(prev => !prev)}
                  className={`ui-control rounded-md border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    hideArchived
                      ? 'border-[#be123c] bg-[#be123c] text-white'
                      : 'border-stone-300 bg-white text-stone-700'
                  }`}
                >
                  {hideArchived ? '2026年度のみ表示中' : '過年度を隠す'}
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-4 space-y-3">
        {selectedItem ? (
          <div className="max-w-3xl">
            <SharedDetailPanel
              item={selectedItem}
              uiId={uiId}
              chromeMode={chromeMode}
              errorFeedback={errorFeedback}
              onBack={onBackToList}
              onSubmitOption={onSubmitOption}
            />
          </div>
        ) : (
          <>
            <div className="text-sm font-semibold text-zinc-600 tabular-nums">
              表示中：{filteredHub.length} 件（5領域横断ビュー）
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredHub.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenItem(item)}
                  className={`ui-control flex flex-col justify-between rounded-lg border p-4 text-left cursor-pointer ${
                    item.isArchived
                      ? 'border-zinc-200 bg-zinc-100 hover:border-zinc-400'
                      : 'border-zinc-200 bg-white hover:border-zinc-900'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="rounded bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700 whitespace-nowrap">
                        {domainLabelMap[item.domain]}
                      </span>
                      <span className="font-ui-mono text-zinc-500 tabular-nums">{item.dateLabel}</span>
                    </div>
                    <div className="text-base font-bold text-zinc-950">{item.title}</div>
                    <div className="text-sm text-zinc-600">
                      {item.contextLabel} ・ {item.statusLabel}
                    </div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between text-sm">
                    <span className="text-zinc-600">現在：{item.currentOption}</span>
                    <span className="font-semibold text-zinc-900">開く</span>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
};
