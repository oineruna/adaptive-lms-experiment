import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Type
} from 'lucide-react';
import { DOMAIN_AREAS } from '../../data/uiCatalog';
import { pickCandidateItem } from '../../data/domainTasks';
import { domainIcon } from './CoreNavUis';
import { SharedDetailPanel } from './SharedDetailPanel';
import type { AdaptiveUiViewProps } from './types';

export const SpotlightAgentUis: React.FC<AdaptiveUiViewProps> = ({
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
  const candidate = pickCandidateItem(items, mission, activeDomain, isHit);

  // U13: 折りたたみトレイ開閉
  const [trayExpanded, setTrayExpanded] = useState(false);

  useEffect(() => {
    setTrayExpanded(false);
  }, [uiId, activeDomain, mission.id]);

  // ------------------------------------------------------------------
  // U12：Editorial Burgundy 非対称Bento（温かみのある紙面×バーガンディ）
  // ------------------------------------------------------------------
  if (uiId === 'u12') {
    const secondary = items.filter(i => i.id !== candidate.id);
    const heroClasses = 'bg-white border border-stone-200 border-t-4 border-t-[#881337] text-stone-950 shadow-xs';
    const badgeClasses = 'bg-[#881337] text-white';
    const ctaClasses = 'bg-[#881337] text-white hover:bg-[#9f1239]';

    return (
      <div
        className={`animate-stage-enter min-h-screen bg-[#f7f3ed] text-stone-900 pb-20 ${
          isNeutral ? 'font-lms-standard' : 'font-ui-modern'
        }`}
      >
        <header className="sticky top-0 z-30 border-t-4 border-t-[#881337] border-b border-stone-200 bg-[#fffdf9] px-6 py-4">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="text-xl font-bold tracking-tight text-[#881337]">
                Campus Digest
              </span>
              <span className="text-sm text-stone-500">{areaDef.label} ビュー</span>
            </div>
            <nav aria-label="ダイジェストメニュー" className="flex flex-wrap gap-1.5">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? ctaClasses
                        : 'border border-stone-200 bg-white text-stone-700 hover:bg-rose-50 hover:text-[#881337]'
                    }`}
                  >
                    {area.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-6 py-4">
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
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <article
                className={`flex flex-col justify-between rounded-xl p-8 lg:col-span-7 ${heroClasses}`}
              >
                <div className="space-y-3">
                  <span
                    className={`inline-block rounded-md px-3 py-1 text-sm font-semibold whitespace-nowrap ${badgeClasses}`}
                  >
                    注目ピック・{candidate.statusLabel}
                  </span>
                  <h1 className="text-2xl font-bold leading-snug text-zinc-950">
                    {candidate.title}
                  </h1>
                  <p className="text-sm font-medium text-zinc-600">
                    {candidate.contextLabel} ・ {candidate.dateLabel}
                  </p>
                  <p className="pt-2 text-base leading-relaxed text-zinc-800">
                    {candidate.description}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-sm font-medium text-zinc-700">
                    現在設定：{candidate.currentOption}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenItem(candidate, { shortcut: true })}
                    className={`ui-control inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-base font-semibold whitespace-nowrap cursor-pointer ${ctaClasses}`}
                  >
                    <span>プロパティを開く</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>

              <aside className="space-y-2.5 lg:col-span-5">
                <h2 className="text-base font-bold text-zinc-800 border-b border-zinc-200 pb-2">
                  インデックス一覧（その他 {secondary.length} 件）
                </h2>
                {secondary.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenItem(item)}
                    className={`ui-control flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left cursor-pointer ${
                      item.isArchived
                        ? 'border-zinc-200 bg-zinc-100 hover:border-zinc-400'
                        : 'border-zinc-200 bg-white hover:border-zinc-900'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-ui-mono text-sm font-semibold text-zinc-500 pt-0.5 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <div className="text-base font-semibold text-zinc-950">{item.title}</div>
                        <div className="text-sm text-zinc-600 tabular-nums">
                          {item.dateLabel} ・ {item.statusLabel}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-zinc-500 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </aside>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U13：Gmail Priority Inbox 風 優先1件＋残り項目折りたたみ格納
  // ------------------------------------------------------------------
  if (uiId === 'u13') {
    const folded = items.filter(i => i.id !== candidate.id);
    const activePill = isNeutral ? 'bg-zinc-900 text-white' : 'bg-[#0b57d0] text-white';
    const cardFrame = isNeutral ? 'border-2 border-zinc-900' : 'border-2 border-[#0b57d0]';

    return (
      <div
        className={`animate-stage-enter min-h-screen bg-[#f6f8fc] text-zinc-900 pb-20 ${
          isNeutral ? 'font-lms-standard' : 'font-ui-modern'
        }`}
      >
        <header data-ui-role="nav-container" className={`sticky top-0 z-30 border-b px-6 py-3.5 ${isNeutral ? 'border-zinc-300 bg-zinc-50' : 'border-slate-200 bg-white'}`}>
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
            <span className="text-lg font-bold text-zinc-950">
              {isNeutral ? 'PriorityInbox' : 'ClearInbox'}
            </span>
            <nav aria-label="受信トレイフォルダ" className="flex flex-wrap gap-2">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? activePill
                        : 'bg-[#eaf1fb] text-slate-800 hover:bg-[#d3e3fd]'
                    }`}
                  >
                    {area.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-6 py-4 space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-zinc-950">{areaDef.heading}</h1>
            <p className="text-sm text-zinc-600">{areaDef.subtitle}</p>
          </div>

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
            <div data-ui-role="list-container" className="space-y-4">
              <section
                data-ui-role="work-item"
                data-ui-key={candidate.id}
                data-ui-spot="true"
                className={`rounded-2xl bg-white p-6 ${cardFrame}`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className={`rounded-full px-3 py-0.5 text-sm font-semibold whitespace-nowrap ${activePill}`}>
                    優先項目・{candidate.statusLabel}
                  </span>
                  <span className="font-ui-mono text-sm text-zinc-600 tabular-nums">
                    {candidate.dateLabel}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-zinc-950">{candidate.title}</h2>
                    <p className="text-sm text-zinc-600">
                      {candidate.contextLabel} ・ 現在設定：{candidate.currentOption}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenItem(candidate, { shortcut: true })}
                    className={`ui-control rounded-full px-5 py-2.5 text-sm font-bold whitespace-nowrap cursor-pointer ${activePill}`}
                  >
                    詳細・設定を開く
                  </button>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setTrayExpanded(prev => !prev)}
                  className="ui-control flex w-full items-center justify-between gap-3 bg-slate-100/80 px-5 py-3.5 text-left hover:bg-slate-200/70 cursor-pointer"
                >
                  <span className="text-sm font-bold text-zinc-800">
                    その他の項目（{folded.length}件・初期折りたたみ）
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-700 whitespace-nowrap">
                    <span>{trayExpanded ? 'トレイを閉じる' : 'すべて表示する'}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-150 ${trayExpanded ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                {trayExpanded && (
                  <div className="animate-panel-reveal divide-y divide-slate-200">
                    {folded.map(item => (
                      <button
                        key={item.id}
                        type="button"
                        data-ui-role="work-item"
                        data-ui-key={item.id}
                        onClick={() => onOpenItem(item)}
                        className="ui-control flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-slate-50 cursor-pointer"
                      >
                        <div>
                          <div className="text-base font-bold text-zinc-950">{item.title}</div>
                          <div className="text-sm text-zinc-600 tabular-nums">
                            {item.contextLabel} ・ {item.dateLabel} ・ {item.statusLabel}
                          </div>
                        </div>
                        <span
                          className={`text-sm font-semibold whitespace-nowrap ${
                            isNeutral ? 'text-zinc-900' : 'text-[#0b57d0]'
                          }`}
                        >
                          開く
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U15：GOV.UK / 公的アクセシビリティ要約リスト（ClearRead Campus：アイボリー×濃紺×オーカー）
  // ------------------------------------------------------------------
  const largeHeaderBorder = 'border-b-4 border-[#b45309] bg-[#1e293b] text-white';
  const largeActiveBtn = 'border-[#f59e0b] bg-[#f59e0b] text-slate-950';
  const largeCtaBg = 'bg-[#1e293b] text-white hover:bg-[#0f172a]';

  return (
    <div className="font-lms-standard animate-stage-enter min-h-screen bg-[#fffdf7] text-slate-950 pb-4">
      <header data-ui-role="nav-container" className={`sticky top-0 z-30 ${largeHeaderBorder} px-5 py-2`}>
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center gap-2 justify-self-start">
            <Type className="h-5 w-5 text-amber-400 shrink-0" aria-hidden="true" />
            <span className="text-base font-bold text-white whitespace-nowrap">
              ClearRead Campus
            </span>
          </div>
          <nav aria-label="領域選択タブ" className="flex flex-wrap items-center justify-center gap-1.5 justify-self-center">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  data-ui-role="nav-item"
                  data-ui-key={area.id}
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control inline-flex items-center gap-1.5 rounded-none border-2 px-3.5 py-1.5 text-sm font-bold whitespace-nowrap cursor-pointer ${
                    active
                      ? largeActiveBtn
                      : 'border-slate-500 bg-slate-800 text-white hover:border-amber-300'
                  }`}
                >
                  {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                  <span>{area.label}</span>
                </button>
              );
            })}
          </nav>
          <span className="hidden lg:inline-block justify-self-end border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-sm font-bold text-slate-950 whitespace-nowrap">
            公的標準レイアウト
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-3 space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-lg font-bold text-slate-950">{areaDef.heading}</h1>
            <span className="text-sm text-slate-700">{areaDef.subtitle}</span>
          </div>
          <span className="text-sm font-bold text-slate-800 tabular-nums whitespace-nowrap">
            全 {items.length} 件
          </span>
        </div>

        {selectedItem ? (
          <SharedDetailPanel
            item={selectedItem}
            uiId={uiId}
            chromeMode={chromeMode}
            mode="large"
            errorFeedback={errorFeedback}
            onBack={onBackToList}
            onSubmitOption={onSubmitOption}
          />
        ) : (
          <div data-ui-role="list-container" className="border-y-2 border-slate-950 divide-y divide-slate-300">
            {items.map(item => (
              <button
                key={item.id}
                type="button"
                data-ui-role="work-item"
                data-ui-key={item.id}
                onClick={() => onOpenItem(item)}
                className={`ui-control group flex w-full items-center justify-between gap-3 py-1.5 px-3 text-left cursor-pointer ${
                  item.isArchived ? 'bg-slate-100 hover:bg-slate-200/70' : 'bg-white hover:bg-amber-50/40'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="border border-slate-900 bg-amber-100 px-2 py-0.5 text-sm font-bold text-slate-950 whitespace-nowrap shrink-0">
                    {item.statusLabel}
                  </span>
                  <span className="text-[15px] font-bold text-slate-950 underline decoration-2 underline-offset-4 whitespace-nowrap">
                    {item.title}
                  </span>
                  <span className="text-sm font-medium text-slate-800 truncate">
                    {item.contextLabel} ／ 現在：{item.currentOption}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {item.dateLabel}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-3 py-1 text-sm font-bold whitespace-nowrap ${largeCtaBg}`}>
                    <span>設定する</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
