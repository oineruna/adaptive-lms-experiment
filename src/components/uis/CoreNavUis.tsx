import React from 'react';
import {
  Archive,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Columns3,
  Home,
  LayoutGrid
} from 'lucide-react';
import { DOMAIN_AREAS } from '../../data/uiCatalog';
import { SharedDetailPanel } from './SharedDetailPanel';
import type { AdaptiveUiViewProps } from './types';
import type { DomainAreaId, WorkItem } from '../../types/experiment';

export function domainIcon(domain: DomainAreaId, className = 'h-4 w-4') {
  switch (domain) {
    case 'announcements':
      return <Home className={className} aria-hidden="true" />;
    case 'courses':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'submissions':
      return <ClipboardList className={className} aria-hidden="true" />;
    case 'evaluations':
      return <Award className={className} aria-hidden="true" />;
    case 'alerts':
      return <Bell className={className} aria-hidden="true" />;
  }
}

export const CoreNavUis: React.FC<AdaptiveUiViewProps> = ({
  uiId,
  chromeMode,
  activeDomain,
  items,
  selectedItem,
  errorFeedback,
  onSelectDomain,
  onOpenItem,
  onBackToList,
  onSubmitOption
}) => {
  const areaDef = DOMAIN_AREAS.find(a => a.id === activeDomain) ?? DOMAIN_AREAS[0];
  const isNeutral = chromeMode === 'controlled-neutral';

  // ------------------------------------------------------------------
  // U00：標準左サイドバー＋2列均等カード（Canvas / Academic Desk 基準）
  // ------------------------------------------------------------------
  if (uiId === 'u00') {
    const activeRailClass = isNeutral
      ? 'bg-zinc-950 text-white font-semibold border border-zinc-700'
      : 'bg-[#1d4ed8] text-white font-semibold';
    const cardHoverBorder = isNeutral ? 'hover:border-zinc-900' : 'hover:border-[#1d4ed8]';
    const detailLinkColor = isNeutral ? 'text-zinc-900' : 'text-[#1d4ed8]';

    return (
      <div className="font-lms-standard animate-stage-enter flex min-h-screen bg-[#f6f6f5] text-zinc-900">
        <aside data-ui-role="nav-container" className="w-56 shrink-0 bg-slate-900 text-slate-100 flex flex-col justify-between px-4 py-4">
          <div className="border-b border-slate-700 pb-3">
            <div className="text-base font-bold tracking-tight text-white">Academic Desk</div>
            <div className="text-sm text-slate-400">2026年度後期</div>
          </div>
          <nav aria-label="主要メニュー" className="my-auto space-y-1.5 py-4">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  data-ui-role="nav-item"
                  data-ui-key={area.id}
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-[15px] font-medium whitespace-nowrap cursor-pointer ${
                    active
                      ? activeRailClass
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                  <span>{area.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="text-sm text-slate-500 border-t border-slate-800 pt-3">標準レイアウト</div>
        </aside>

        <main className="flex-1 px-6 py-3 pb-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-2">
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="text-lg font-bold text-zinc-950">{areaDef.heading}</h1>
              <span className="text-sm text-zinc-600">{areaDef.subtitle}</span>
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
            <div data-ui-role="list-container" className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {items.map(item => (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  onClick={() => onOpenItem(item)}
                  className={`ui-control group flex flex-col justify-between gap-2 rounded-lg border px-4 py-2.5 text-left cursor-pointer ${
                    item.isArchived
                      ? 'border-zinc-200 bg-zinc-100 hover:border-zinc-400'
                      : `border-zinc-200 bg-white ${cardHoverBorder}`
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`rounded px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${
                          item.isArchived
                            ? 'bg-zinc-300 text-zinc-800'
                            : 'bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        {item.statusLabel}
                      </span>
                      <h2 className="text-[15px] font-bold text-zinc-950 group-hover:underline truncate">
                        {item.title}
                      </h2>
                    </div>
                    <span className="text-sm font-semibold text-zinc-700 tabular-nums whitespace-nowrap shrink-0">
                      {item.dateLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-zinc-600 truncate">
                      {item.contextLabel} ・ 設定：{item.currentOption}
                    </span>
                    <span className={`inline-flex items-center gap-0.5 font-semibold whitespace-nowrap shrink-0 ${detailLinkColor}`}>
                      <span>詳細</span>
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
  }

  // ------------------------------------------------------------------
  // U01：Google Classroom 風 上部中央タブ＋1行ストリーム（スクロール0・フォントそのまま）
  // ------------------------------------------------------------------
  if (uiId === 'u01') {
    const accentBg = isNeutral ? 'bg-slate-900' : 'bg-[#137333]';
    const rootFont = isNeutral ? 'font-lms-standard' : 'font-ui-rounded';

    return (
      <div className={`animate-stage-enter min-h-screen bg-white text-zinc-900 pb-4 ${rootFont}`}>
        <header data-ui-role="nav-container" className={`sticky top-0 z-30 border-b border-[#0f5b28] px-5 py-2 text-white ${accentBg}`}>
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-2.5 justify-self-start">
              <LayoutGrid className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="text-base font-bold whitespace-nowrap">
                {isNeutral ? 'StreamDesk' : 'Classroom Stream'}
              </span>
            </div>

            <nav aria-label="上部セクションタブ" className="flex flex-wrap items-center justify-center gap-1.5 justify-self-center">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-[#137333] font-bold'
                        : 'text-white/90 hover:bg-white/15'
                    }`}
                  >
                    {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                    <span>{area.label}</span>
                  </button>
                );
              })}
            </nav>

            <span className="hidden lg:inline-block justify-self-end text-sm text-white/90 whitespace-nowrap tabular-nums">
              全 {items.length} 件
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-6 py-3 space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-2">
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="text-lg font-bold text-zinc-950">{areaDef.heading}</h1>
              <span className="text-sm text-zinc-600">{areaDef.subtitle}</span>
            </div>
            <span className="text-sm font-semibold text-[#137333] tabular-nums whitespace-nowrap">
              ストリーム表示・全 {items.length} 件
            </span>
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
            <div data-ui-role="list-container" className="space-y-1.5">
              {items.map(item => (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  onClick={() => onOpenItem(item)}
                  className={`ui-control flex w-full items-center justify-between gap-3 rounded-lg border border-[#dadce0] bg-white px-4 py-2 text-left cursor-pointer ${
                    isNeutral
                      ? 'hover:border-zinc-900 hover:bg-zinc-50'
                      : 'hover:border-[#137333] hover:bg-[#f1f8f3]/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        isNeutral
                          ? 'bg-zinc-100 text-zinc-700'
                          : item.isArchived
                            ? 'bg-zinc-100 text-zinc-500'
                            : 'bg-[#e6f4ea] text-[#137333]'
                      }`}
                    >
                      {domainIcon(item.domain, 'h-4 w-4')}
                    </span>
                    <span className="text-[15px] font-bold text-zinc-950 whitespace-nowrap">
                      {item.title}
                    </span>
                    <span className="rounded bg-zinc-100 px-2 py-0.5 text-sm font-semibold text-zinc-700 whitespace-nowrap">
                      {item.statusLabel}
                    </span>
                    <span className="text-sm text-zinc-600 truncate">
                      {item.contextLabel} ・ 現在：{item.currentOption}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm shrink-0">
                    <span className="font-semibold text-zinc-700 tabular-nums whitespace-nowrap">
                      {item.dateLabel}
                    </span>
                    <span
                      className={`rounded-full px-3 py-0.5 font-semibold whitespace-nowrap ${
                        isNeutral ? 'bg-zinc-100 text-zinc-900' : 'bg-[#e6f4ea] text-[#137333]'
                      }`}
                    >
                      開く
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U02：Trello / Jira Board 風 3列レーン＋カード詳細モーダル（中立分類・ネタバレ防止）
  // ------------------------------------------------------------------
  if (uiId === 'u02') {
    const laneTitlesByDomain: Record<DomainAreaId, [string, string, string]> = {
      announcements: ['教務・履修系', '施設・IT系', '学生支援系'],
      courses: ['データ・解析系', '設計・心理系', '演習・ゼミ系'],
      submissions: ['データ・解析系', '設計・心理系', '演習・ゼミ系'],
      evaluations: ['データ・解析系', '設計・心理系', '演習・ゼミ系'],
      alerts: ['教務・成績系', '課題・履修系', '設備・安全系']
    };
    const [laneTitle0, laneTitle1, laneTitle2] = laneTitlesByDomain[activeDomain];
    const getNeutralLaneIdx = (item: WorkItem): number => {
      const suffix = Number.parseInt(item.id.split('-').pop() ?? '0', 10);
      return Number.isFinite(suffix) ? suffix % 3 : 0;
    };
    const lanes: { key: string; title: string; dotColor: string; list: WorkItem[] }[] = [
      {
        key: 'group-0',
        title: laneTitle0,
        dotColor: 'bg-[#0c66e4]',
        list: items.filter(i => getNeutralLaneIdx(i) === 0)
      },
      {
        key: 'group-1',
        title: laneTitle1,
        dotColor: 'bg-[#0284c7]',
        list: items.filter(i => getNeutralLaneIdx(i) === 1)
      },
      {
        key: 'group-2',
        title: laneTitle2,
        dotColor: 'bg-[#5e6c84]',
        list: items.filter(i => getNeutralLaneIdx(i) === 2)
      }
    ];

    const headerColor = isNeutral
      ? 'bg-slate-900 text-white border-slate-800'
      : 'bg-[#026aa7] text-white border-[#055a8c]';
    const boardBg = isNeutral ? 'bg-[#f6f6f5]' : 'bg-[#eff3f8]';
    const rootFont = isNeutral ? 'font-lms-standard' : 'font-ui-modern';

    return (
      <div className={`animate-stage-enter min-h-screen text-zinc-900 pb-4 ${boardBg} ${rootFont}`}>
        <header data-ui-role="nav-container" className={`sticky top-0 z-30 border-b px-5 py-2 ${headerColor}`}>
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-2 justify-self-start">
              <Columns3 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="text-base font-bold whitespace-nowrap">StageBoard</span>
            </div>
            <nav aria-label="ボード切替" className="flex flex-wrap items-center justify-center gap-1.5 justify-self-center">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? isNeutral
                          ? 'bg-white text-zinc-950 font-bold'
                          : 'bg-white text-[#026aa7] font-bold'
                        : 'bg-white/15 text-white hover:bg-white/25'
                    }`}
                  >
                    {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                    <span>{area.label}</span>
                  </button>
                );
              })}
            </nav>
            <span className="hidden lg:inline-block justify-self-end text-sm text-white/85 whitespace-nowrap">
              {areaDef.label}ボード
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-5 py-3">
          <div data-ui-role="list-container" className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {lanes.map(lane => (
              <section
                key={lane.key}
                className="flex flex-col rounded-xl border border-slate-300/70 bg-[#ebecf0] p-3 space-y-2"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${isNeutral ? 'bg-zinc-600' : lane.dotColor}`} />
                    <h2 className="text-[15px] font-bold text-[#172b4d]">{lane.title}</h2>
                  </div>
                  <span className="rounded bg-white/80 px-2 py-0.5 text-sm font-bold text-slate-700 tabular-nums">
                    {lane.list.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {lane.list.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      data-ui-role="work-item"
                      data-ui-key={item.id}
                      onClick={() => onOpenItem(item)}
                      className={`ui-control w-full rounded-lg border px-3.5 py-2.5 text-left shadow-[0_1px_1px_rgba(9,30,66,0.22)] cursor-pointer ${
                        selectedItem?.id === item.id
                          ? 'border-2 border-[#026aa7] bg-sky-50'
                          : item.isArchived
                            ? 'border-slate-300 bg-slate-100 hover:border-slate-400'
                            : 'border-slate-200 bg-white hover:border-[#026aa7]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-sm text-slate-600 tabular-nums">
                        <span className="font-semibold">{item.statusLabel}</span>
                        <span className="font-semibold text-slate-700">{item.dateLabel}</span>
                      </div>
                      <div className="mt-1 text-[15px] font-bold text-[#172b4d]">{item.title}</div>
                      <div className="mt-0.5 flex items-center justify-between gap-2 text-sm">
                        <span className="text-slate-600 truncate">{item.contextLabel}</span>
                        <span className={`font-semibold whitespace-nowrap ${isNeutral ? 'text-zinc-900' : 'text-[#026aa7]'}`}>
                          {item.currentOption}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </main>

        {selectedItem && (
          <div
            onClick={onBackToList}
            className="animate-backdrop-fade fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-slate-950/40 p-4 pt-14 sm:p-8"
          >
            <div
              onClick={e => e.stopPropagation()}
              className="animate-panel-reveal relative w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl"
            >
              <SharedDetailPanel
                item={selectedItem}
                uiId={uiId}
                chromeMode={chromeMode}
                errorFeedback={errorFeedback}
                onBack={onBackToList}
                onSubmitOption={onSubmitOption}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U03：Google Calendar Schedule View（サンセリフ＋統一ブルー系指標ドット・バイアスフィルタ排除）
  // ------------------------------------------------------------------
  const agendaItems = items;

  return (
    <div
      className={`animate-stage-enter min-h-screen pb-4 ${
        isNeutral ? 'font-lms-standard bg-[#f6f6f5] text-zinc-900' : 'font-ui-modern bg-[#f8f9fa] text-[#3c4043]'
      }`}
    >
      <header data-ui-role="nav-container" className={`sticky top-0 z-30 border-b px-5 py-2 ${isNeutral ? 'border-zinc-300 bg-zinc-50' : 'border-[#dadce0] bg-white'}`}>
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center gap-2.5 justify-self-start">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg text-white ${
                isNeutral ? 'bg-zinc-900' : 'bg-[#1a73e8]'
              }`}
            >
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-base font-bold text-[#202124] whitespace-nowrap">
              CalendarPlan
            </span>
          </div>

          <nav aria-label="領域メニュー" className="flex flex-wrap items-center justify-center gap-1.5 justify-self-center">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  data-ui-role="nav-item"
                  data-ui-key={area.id}
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    active
                      ? isNeutral
                        ? 'bg-zinc-900 text-white'
                        : 'bg-[#e8f0fe] text-[#1967d2]'
                      : 'text-[#5f6368] hover:bg-[#f1f3f4] hover:text-[#202124]'
                  }`}
                >
                  {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                  <span>{area.label}</span>
                </button>
              );
            })}
          </nav>

          <span className="hidden lg:inline-block justify-self-end text-sm text-[#5f6368] whitespace-nowrap">
            スケジュール一覧
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-3 space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#dadce0] pb-2">
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-lg font-bold text-[#202124]">{areaDef.heading}</h1>
            <span className="text-sm text-[#5f6368]">期限・実施日順のスケジュールリスト</span>
          </div>
          <span className="text-sm font-semibold text-[#5f6368] tabular-nums whitespace-nowrap">
            全 {agendaItems.length} 件
          </span>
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
          <div data-ui-role="list-container" className="overflow-hidden rounded-xl border border-[#dadce0] bg-white divide-y divide-[#e8eaed]">
            {agendaItems.map(item => {
              const dotClass = item.isArchived
                ? 'bg-[#9aa0a6]'
                : isNeutral
                  ? item.urgency === 'urgent'
                    ? 'bg-zinc-900'
                    : 'bg-zinc-400'
                  : item.urgency === 'urgent'
                    ? 'bg-[#1a73e8]'
                    : item.urgency === 'done'
                      ? 'bg-[#8ab4f8]'
                      : 'bg-[#4285f4]';

              return (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  onClick={() => onOpenItem(item)}
                  className="ui-control flex w-full items-center gap-3 px-4 py-1.5 text-left hover:bg-[#f8f9fa] cursor-pointer"
                >
                  <span className="w-32 shrink-0 text-sm font-semibold text-[#3c4043] tabular-nums whitespace-nowrap">
                    {item.dateLabel}
                  </span>
                  <span
                    className={`flex flex-1 items-center justify-between gap-3 rounded-lg px-3.5 py-1.5 ${
                      item.isArchived
                        ? 'bg-[#f1f3f4] text-[#5f6368]'
                        : isNeutral
                          ? 'bg-white border border-zinc-200'
                          : 'bg-[#e8f0fe]/45 text-[#202124]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`} />
                      <span className="text-[15px] font-bold text-[#202124] whitespace-nowrap">
                        {item.title}
                      </span>
                      <span className="text-sm text-[#5f6368] truncate">
                        {item.contextLabel} ・ {item.statusLabel}
                      </span>
                    </span>
                    <span className="flex items-center gap-2 text-sm shrink-0">
                      {item.isArchived && (
                        <Archive className="h-4 w-4 text-[#5f6368]" aria-hidden="true" />
                      )}
                      <span className="rounded-md bg-white px-2.5 py-0.5 font-medium text-[#3c4043] border border-[#dadce0] whitespace-nowrap">
                        {item.currentOption}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
