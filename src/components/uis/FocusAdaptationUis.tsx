import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Compass,
  MessageSquare,
  Search
} from 'lucide-react';
import { DOMAIN_AREAS } from '../../data/uiCatalog';
import { pickCandidateItem } from '../../data/domainTasks';
import { domainIcon } from './CoreNavUis';
import { SharedDetailPanel } from './SharedDetailPanel';
import type { AdaptiveUiViewProps } from './types';

export const FocusAdaptationUis: React.FC<AdaptiveUiViewProps> = ({
  uiId,
  chromeMode,
  activeDomain,
  items,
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

  const [u08Idx, setU08Idx] = useState(0);
  const [u08Option, setU08Option] = useState('');

  const domainCandidate = pickCandidateItem(items, mission, activeDomain, isHit);
  const safeU08Idx = items.length > 0 ? Math.min(u08Idx, items.length - 1) : 0;
  const focusItem = items[safeU08Idx] ?? items[0];

  useEffect(() => {
    setU08Idx(0);
  }, [uiId, activeDomain, mission.id]);

  useEffect(() => {
    if (focusItem) {
      setU08Option(focusItem.currentOption);
    }
  }, [focusItem?.id, focusItem?.currentOption]);

  // ------------------------------------------------------------------
  // U08：予測なし 1件集中ページ送り型（FocusStep：他項目を隠し1枚ずつ確認）
  // ------------------------------------------------------------------
  if (uiId === 'u08') {
    const bgStage = isNeutral ? 'bg-[#f6f6f5] font-lms-standard' : 'bg-[#f4fbf6] font-ui-rounded';
    const progressAccent = isNeutral
      ? 'bg-zinc-900 hover:bg-zinc-800'
      : 'border-b-4 border-green-900 bg-green-600 hover:bg-green-700';

    const stepFocusItem = (delta: number) => {
      if (items.length === 0) return;
      setU08Idx(prev => (prev + delta + items.length) % items.length);
    };

    return (
      <div className={`animate-stage-enter min-h-screen text-zinc-900 pb-4 ${bgStage}`}>
        <header
          data-ui-role="nav-container"
          className="sticky top-0 z-30 border-b-2 border-green-700 bg-white px-5 py-2"
        >
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-2 justify-self-start">
              <Compass
                className={`h-5 w-5 shrink-0 ${isNeutral ? 'text-zinc-900' : 'text-green-700'}`}
                aria-hidden="true"
              />
              <span className="text-base font-bold text-zinc-950 whitespace-nowrap">
                FocusStep
              </span>
            </div>
            <nav aria-label="フォーカス領域メニュー" className="flex flex-wrap items-center justify-center gap-1.5 justify-self-center">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? isNeutral
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-green-700 bg-green-700 text-white'
                        : 'border-zinc-300 bg-white text-zinc-800 hover:border-green-700'
                    }`}
                  >
                    {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                    <span>{area.label}</span>
                  </button>
                );
              })}
            </nav>
            <span className="hidden lg:inline-block justify-self-end text-sm text-zinc-600 whitespace-nowrap">
              1件集中ページ送り
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-3xl px-6 py-3.5 space-y-3.5">
          {/* 1件送りページネーション（予測なし・均等 1..N） */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-green-200 bg-white px-4 py-2.5">
            <button
              type="button"
              onClick={() => stepFocusItem(-1)}
              className="ui-control inline-flex items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3.5 py-1.5 text-sm font-bold text-zinc-800 hover:border-green-700 hover:text-green-900 whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>前の項目</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1 tabular-nums">
              {items.map((item, idx) => {
                const active = idx === safeU08Idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setU08Idx(idx)}
                    className={`ui-control h-8 min-w-[32px] rounded-lg px-2 text-sm font-bold cursor-pointer ${
                      active
                        ? 'bg-green-700 text-white'
                        : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-green-600'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => stepFocusItem(1)}
              className="ui-control inline-flex items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3.5 py-1.5 text-sm font-bold text-zinc-800 hover:border-green-700 hover:text-green-900 whitespace-nowrap cursor-pointer"
            >
              <span>次の項目</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {focusItem && (
            <div
              data-ui-role="list-container"
              className="rounded-2xl border-2 border-zinc-200 bg-white p-6 shadow-xs space-y-5"
            >
              <div
                data-ui-role="work-item"
                data-ui-key={focusItem.id}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-green-100 px-3 py-0.5 text-sm font-bold text-green-900 tabular-nums whitespace-nowrap">
                      {areaDef.label} ・ {safeU08Idx + 1} / {items.length}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-sm font-semibold text-zinc-700 whitespace-nowrap">
                      {focusItem.statusLabel}
                    </span>
                  </div>
                  <span className="font-ui-mono text-base font-bold text-green-900 tabular-nums whitespace-nowrap">
                    {focusItem.dateLabel}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="text-sm font-semibold text-zinc-600">
                    {focusItem.contextLabel} ・ 現在：{focusItem.currentOption}
                  </div>
                  <h1 className="text-2xl font-bold text-zinc-950">{focusItem.title}</h1>
                  <p className="text-base leading-relaxed text-zinc-700">
                    {focusItem.description}
                  </p>
                </div>

                <div className="border-t border-zinc-200 pt-4 space-y-2.5">
                  <div className="text-sm font-bold text-zinc-900">{focusItem.settingLabel}</div>
                  <div
                    className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                    role="radiogroup"
                    aria-label={focusItem.settingLabel}
                  >
                    {focusItem.options.map(opt => {
                      const active = u08Option === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => {
                            setU08Option(opt);
                            onOpenItem(focusItem);
                          }}
                          className={`ui-control rounded-xl border-2 px-4 py-3 text-left text-base font-semibold cursor-pointer ${
                            isNeutral ? '' : 'border-b-4'
                          } ${
                            active
                              ? isNeutral
                                ? 'border-zinc-900 bg-zinc-100 text-zinc-950'
                                : 'border-green-700 bg-green-50 text-green-950'
                              : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {errorFeedback && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-900">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorFeedback}</span>
                  </div>
                )}

                <div className="flex items-center justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => onSubmitOption(focusItem, u08Option)}
                    className={`ui-control inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-base font-bold text-white whitespace-nowrap cursor-pointer ${progressAccent}`}
                  >
                    <span>設定を保存する</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U09（CHI 2009 注目ハイライト）および U24（周辺減光フォーカス）
  // どちらも U00 と 1px も違わない同一空間座標を共有する厳密統制対照群
  // ------------------------------------------------------------------
  if (uiId === 'u09' || uiId === 'u24') {
    const isDimMode = uiId === 'u24';
    const railBg = isDimMode ? 'bg-[#27201c] text-stone-100' : 'bg-[#0c4a6e] text-sky-50';
    const stageBg = isDimMode ? 'bg-[#f7f4ef]' : 'bg-[#f0f7fc]';
    const activeRailClass = isDimMode
      ? 'bg-[#b45309] text-white font-semibold'
      : 'bg-[#0284c7] text-white font-semibold';

    return (
      <div className={`font-lms-standard animate-stage-enter flex min-h-screen ${stageBg} text-zinc-900`}>
        <aside data-ui-role="nav-container" className={`w-60 shrink-0 ${railBg} flex flex-col justify-between p-5`}>
          <div className="space-y-6">
            <div className={`border-b pb-4 ${isDimMode ? 'border-stone-700' : 'border-sky-800'}`}>
              <div className="text-lg font-bold tracking-tight text-white">
                {isDimMode ? 'FocusDim Desk' : 'Highlight Desk'}
              </div>
              <div className={`text-sm ${isDimMode ? 'text-stone-400' : 'text-sky-200'}`}>2026年度後期 履修管理</div>
            </div>
            <nav aria-label="主要メニュー" className="space-y-1.5">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-base font-medium whitespace-nowrap cursor-pointer ${
                      active
                        ? activeRailClass
                        : isDimMode
                          ? 'text-stone-300 hover:bg-stone-800 hover:text-white'
                          : 'text-sky-100 hover:bg-sky-900/70 hover:text-white'
                    }`}
                  >
                    {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                    <span>{area.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
          <div className={`text-sm border-t pt-4 ${isDimMode ? 'border-stone-800 text-stone-400' : 'border-sky-800 text-sky-200'}`}>
            {isDimMode ? '座標維持・周辺減光' : '座標維持・注視補助'}
          </div>
        </aside>

        <main className="flex-1 px-7 py-4 pb-20">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-3">
            <div>
              <div className="text-sm font-medium text-zinc-500">
                {isDimMode ? 'FocusDim Desk' : 'Highlight Desk'} ／ {areaDef.label}
              </div>
              <h1 className="mt-1 text-2xl font-bold text-zinc-950">{areaDef.heading}</h1>
              <p className="mt-0.5 text-sm text-zinc-600">{areaDef.subtitle}</p>
            </div>
            <span className="text-sm font-semibold text-zinc-600 tabular-nums whitespace-nowrap">
              表示件数：{items.length}件
            </span>
          </div>

          {selectedItem ? (
            <div className="max-w-4xl">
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
            <div data-ui-role="list-container" className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {items.map(item => {
                const isSpot = item.id === domainCandidate.id;

                let cardStyle = 'border-zinc-200 bg-white hover:border-zinc-500';
                if (item.isArchived) {
                  cardStyle = 'border-zinc-200 bg-zinc-100 hover:border-zinc-400';
                }

                if (isDimMode) {
                  cardStyle = isSpot
                    ? 'border-2 border-[#b45309] bg-white shadow-xs opacity-100'
                    : `${cardStyle} opacity-45 hover:opacity-100`;
                } else if (isSpot) {
                  cardStyle = 'border-2 border-[#0284c7] bg-sky-50/75';
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    data-ui-role="work-item"
                    data-ui-key={item.id}
                    data-ui-spot={isSpot ? 'true' : undefined}
                    onClick={() => onOpenItem(item, isSpot ? { shortcut: true } : undefined)}
                    className={`ui-control flex flex-col justify-between rounded-lg border p-4 text-left cursor-pointer ${cardStyle}`}
                  >
                    <div className="space-y-1.5">
                      {isSpot && !isDimMode && (
                        <div
                          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-0.5 text-sm font-semibold text-white ${
                            isNeutral ? 'bg-zinc-900' : 'bg-[#0369a1]'
                          }`}
                        >
                          <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>履歴注目ガイド（位置固定）</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap ${
                            item.isArchived
                              ? 'bg-zinc-300 text-zinc-800'
                              : 'bg-zinc-100 text-zinc-800'
                          }`}
                        >
                          {item.statusLabel}
                        </span>
                        <span className="text-sm text-zinc-600 tabular-nums whitespace-nowrap">
                          {item.dateLabel}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-zinc-950">{item.title}</h2>
                      <p className="text-sm text-zinc-600">{item.contextLabel}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-sm">
                      <span className="text-zinc-600">設定：{item.currentOption}</span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${
                          isNeutral || isDimMode ? 'text-zinc-900' : 'text-[#0369a1]'
                        }`}
                      >
                        <span>詳細設定</span>
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U11：Amazon / Personyze 風 押し下げバナー＋右BuyBox（スレート×統一アンバー）
  // ------------------------------------------------------------------
  const portalAccent = isNeutral
    ? 'bg-zinc-900 hover:bg-zinc-800'
    : 'bg-[#b45309] hover:bg-[#92400e]';
  const bannerSurface = isNeutral
    ? 'border-zinc-300 bg-white'
    : 'border-amber-300 bg-amber-50/70';
  const headerBarClass = isNeutral
    ? 'border-b border-zinc-300 bg-zinc-100 text-zinc-950'
    : 'border-b border-slate-800 bg-[#131921] text-white';

  return (
    <div
      className={`animate-stage-enter min-h-screen bg-[#f5f6f8] text-zinc-900 pb-20 ${
        isNeutral ? 'font-lms-standard' : 'font-ui-modern'
      }`}
    >
      <header data-ui-role="nav-container" className={`sticky top-0 z-30 ${headerBarClass}`}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="text-lg font-bold whitespace-nowrap">
            {isNeutral ? 'PickDesk' : 'Campus Commerce'}
          </div>
          <div
            className={`flex flex-1 max-w-md items-center gap-2 rounded-lg px-4 py-1.5 text-sm ${
              isNeutral
                ? 'border border-zinc-300 bg-zinc-50 text-zinc-600'
                : 'bg-white text-zinc-700'
            }`}
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>現在表示中：{areaDef.label}</span>
          </div>
          <nav aria-label="カテゴリバー" className="flex flex-wrap gap-1.5">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  data-ui-role="nav-item"
                  data-ui-key={area.id}
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    active
                      ? `${portalAccent} text-white`
                      : isNeutral
                        ? 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {area.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-4 space-y-4">
        {selectedItem ? (
          <SharedDetailPanel
            item={selectedItem}
            uiId={uiId}
            chromeMode={chromeMode}
            errorFeedback={errorFeedback}
            onBack={onBackToList}
            onSubmitOption={onSubmitOption}
          />
        ) : (
          <>
            <section
              aria-label="優先案内バナー"
              data-ui-role="banner-insert"
              className={`animate-panel-reveal rounded-lg border p-5 flex flex-wrap items-center justify-between gap-4 ${bannerSurface}`}
            >
              <div className="space-y-1">
                <div className="text-sm font-bold text-zinc-800">
                  おすすめショートカット（{domainCandidate.dateLabel}）
                </div>
                <h2 className="text-xl font-bold text-zinc-950">{domainCandidate.title}</h2>
                <p className="text-sm text-zinc-700">
                  {domainCandidate.contextLabel} ・ 現在設定：{domainCandidate.currentOption}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenItem(domainCandidate, { shortcut: true })}
                className={`ui-control rounded-full px-5 py-2.5 text-base font-bold text-white whitespace-nowrap cursor-pointer ${portalAccent}`}
              >
                この項目をすぐ開く
              </button>
            </section>

            <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
              <h1 className="text-xl font-bold text-zinc-950">{areaDef.heading}</h1>
              <span className="font-ui-mono text-sm text-zinc-600 tabular-nums">{items.length}件</span>
            </div>

            <div data-ui-role="list-container" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(item => (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  onClick={() => onOpenItem(item)}
                  className={`ui-control flex flex-col justify-between rounded-lg border p-5 text-left cursor-pointer ${
                    item.isArchived
                      ? 'border-zinc-200 bg-zinc-100 hover:border-zinc-400'
                      : isNeutral
                        ? 'border-zinc-200 bg-white hover:border-zinc-900'
                        : 'border-zinc-200 bg-white hover:border-[#b45309]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-zinc-100 px-2.5 py-0.5 text-sm font-semibold text-zinc-700 whitespace-nowrap">
                      {item.statusLabel}
                    </span>
                    <div className="text-base font-bold text-zinc-950">{item.title}</div>
                    <div className="text-sm text-zinc-600">{item.contextLabel}</div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-sm text-zinc-700 tabular-nums">
                    <span className="font-ui-mono">{item.dateLabel}</span>
                    <span className={`font-semibold ${isNeutral ? 'text-zinc-900' : 'text-[#b45309]'}`}>
                      詳細を見る
                    </span>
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
