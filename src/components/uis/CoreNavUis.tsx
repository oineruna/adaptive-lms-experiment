import React, { useState } from 'react';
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
  LayoutGrid,
  X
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
  const [streamFilter, setStreamFilter] = useState<'all' | 'pending' | 'done' | 'archive'>('all');
  const [agendaFilter, setAgendaFilter] = useState<'all' | 'urgent' | 'normal' | 'done'>('all');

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
        <aside data-ui-role="nav-container" className="w-60 shrink-0 bg-slate-900 text-slate-100 flex flex-col justify-between p-5">
          <div className="space-y-6">
            <div className="border-b border-slate-700 pb-4">
              <div className="text-lg font-bold tracking-tight text-white">Academic Desk</div>
              <div className="text-sm text-slate-400">2026年度後期 履修管理</div>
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
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                    <span>{area.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="text-sm text-slate-500 border-t border-slate-800 pt-4">標準レイアウト</div>
        </aside>

        <main className="flex-1 px-7 py-4 pb-20">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-3">
            <div>
              <div className="text-sm font-medium text-zinc-500">
                Academic Desk ／ {areaDef.label}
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
              {items.map(item => (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  onClick={() => onOpenItem(item)}
                  className={`ui-control group flex flex-col justify-between rounded-lg border p-4 text-left cursor-pointer ${
                    item.isArchived
                      ? 'border-zinc-200 bg-zinc-100 hover:border-zinc-400'
                      : `border-zinc-200 bg-white ${cardHoverBorder}`
                  }`}
                >
                  <div className="space-y-1.5">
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
                    <h2 className="text-lg font-bold text-zinc-950 group-hover:underline">
                      {item.title}
                    </h2>
                    <p className="text-sm text-zinc-600">{item.contextLabel}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-sm">
                    <span className="text-zinc-600">設定：{item.currentOption}</span>
                    <span className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${detailLinkColor}`}>
                      <span>詳細設定</span>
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
  // U01：Google Classroom 風 上段タブ＋ストリーム＋右提出枠
  // ------------------------------------------------------------------
  if (uiId === 'u01') {
    const filtered = items.filter(item => {
      if (streamFilter === 'archive') return item.isArchived;
      if (streamFilter === 'done') return !item.isArchived && item.urgency === 'done';
      if (streamFilter === 'pending') return !item.isArchived && item.urgency !== 'done';
      return true;
    });

    const accentBg = isNeutral ? 'bg-slate-900' : 'bg-[#137333]';
    const accentText = isNeutral
      ? 'text-zinc-900 border-zinc-900'
      : 'text-[#137333] border-[#137333]';
    const rootFont = isNeutral ? 'font-lms-standard' : 'font-ui-rounded';

    return (
      <div className={`animate-stage-enter min-h-screen bg-white text-zinc-900 pb-20 ${rootFont}`}>
        <header data-ui-role="nav-container" className="sticky top-0 z-30 border-b border-[#dadce0] bg-white">
          <div className={`px-6 py-3.5 text-white flex flex-wrap items-center justify-between gap-4 ${accentBg}`}>
            <div className="flex items-center gap-3">
              <LayoutGrid className="h-5 w-5" aria-hidden="true" />
              <span className="text-lg font-bold whitespace-nowrap">
                {isNeutral ? 'StreamDesk' : 'Classroom Stream'}
              </span>
            </div>
            <span className="text-sm text-white/90 whitespace-nowrap">2026年度 クラス課題・連絡</span>
          </div>
          <nav aria-label="上部セクションタブ" className="mx-auto flex max-w-4xl flex-wrap gap-1 px-6">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  data-ui-role="nav-item"
                  data-ui-key={area.id}
                  onClick={() => {
                    setStreamFilter('all');
                    onSelectDomain(area.id);
                  }}
                  className={`ui-control inline-flex items-center gap-2 border-b-2 px-4 py-3.5 text-base font-semibold whitespace-nowrap cursor-pointer ${
                    active ? accentText : 'border-transparent text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {domainIcon(area.id, 'h-4 w-4')}
                  <span>{area.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto max-w-4xl px-6 py-4 space-y-3.5">
          {!isNeutral && !selectedItem && (
            <div className="rounded-xl bg-[#137333] px-6 py-5 text-white flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-green-100">2026年度後期・ストリーム表示</div>
                <h1 className="mt-1 text-2xl font-bold">{areaDef.heading}</h1>
              </div>
              <span className="rounded-full bg-white/15 px-3.5 py-1 text-sm font-semibold tabular-nums">
                全{items.length}件
              </span>
            </div>
          )}

          {(isNeutral || selectedItem) && (
            <div>
              <h1 className="text-2xl font-bold text-zinc-950">{areaDef.heading}</h1>
              <p className="text-sm text-zinc-600">{areaDef.subtitle}</p>
            </div>
          )}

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
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="状態フィルタ">
                {[
                  { key: 'all' as const, label: `すべて (${items.length})` },
                  {
                    key: 'pending' as const,
                    label: `未完了・対応中 (${items.filter(i => !i.isArchived && i.urgency !== 'done').length})`
                  },
                  {
                    key: 'done' as const,
                    label: `確認済・完了 (${items.filter(i => !i.isArchived && i.urgency === 'done').length})`
                  },
                  {
                    key: 'archive' as const,
                    label: `過去記録 (${items.filter(i => i.isArchived).length})`
                  }
                ].map(tab => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={streamFilter === tab.key}
                    onClick={() => setStreamFilter(tab.key)}
                    className={`ui-control rounded-full border px-4 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      streamFilter === tab.key
                        ? isNeutral
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-[#137333] bg-[#137333] text-white'
                        : 'border-[#dadce0] bg-white text-zinc-700 hover:bg-[#f8f9fa]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div data-ui-role="list-container" className="space-y-2.5">
                {filtered.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    data-ui-role="work-item"
                    data-ui-key={item.id}
                    onClick={() => onOpenItem(item)}
                    className={`ui-control flex w-full flex-wrap items-center justify-between gap-4 rounded-lg border border-[#dadce0] bg-white px-5 py-4 text-left cursor-pointer ${
                      isNeutral
                        ? 'hover:border-zinc-900 hover:bg-zinc-50'
                        : 'hover:border-[#137333] hover:bg-[#f1f8f3]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                          isNeutral
                            ? 'bg-zinc-100 text-zinc-700'
                            : item.isArchived
                              ? 'bg-zinc-100 text-zinc-500'
                              : 'bg-[#e6f4ea] text-[#137333]'
                        }`}
                      >
                        {domainIcon(item.domain, 'h-4 w-4')}
                      </span>
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-zinc-950">{item.title}</span>
                          <span className="rounded bg-zinc-100 px-2 py-0.5 text-sm font-semibold text-zinc-700 whitespace-nowrap">
                            {item.statusLabel}
                          </span>
                        </div>
                        <div className="text-sm text-zinc-600">
                          {item.contextLabel} ・ 現在設定：{item.currentOption}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="font-ui-mono text-zinc-600 tabular-nums whitespace-nowrap">
                        {item.dateLabel}
                      </span>
                      <span
                        className={`rounded-full px-3.5 py-1 font-semibold whitespace-nowrap ${
                          isNeutral ? 'bg-zinc-100 text-zinc-900' : 'bg-[#e6f4ea] text-[#137333]'
                        }`}
                      >
                        開く
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U02：Trello / Jira Board 風 3列レーン＋カード詳細モーダル（統一ブルー系）
  // ------------------------------------------------------------------
  if (uiId === 'u02') {
    const lanes: { key: string; title: string; dotColor: string; list: WorkItem[] }[] = [
      {
        key: 'urgent',
        title: '優先対応・期限間近',
        dotColor: 'bg-[#0c66e4]',
        list: items.filter(i => !i.isArchived && i.urgency === 'urgent')
      },
      {
        key: 'normal',
        title: '進行中・通常項目',
        dotColor: 'bg-[#5e6c84]',
        list: items.filter(i => !i.isArchived && i.urgency === 'normal')
      },
      {
        key: 'closed',
        title: '完了・過去記録',
        dotColor: 'bg-slate-400',
        list: items.filter(i => i.isArchived || i.urgency === 'done')
      }
    ];

    const headerColor = isNeutral
      ? 'bg-slate-900 text-white border-slate-800'
      : 'bg-[#026aa7] text-white border-[#055a8c]';
    const boardBg = isNeutral ? 'bg-[#f6f6f5]' : 'bg-[#eff3f8]';
    const rootFont = isNeutral ? 'font-lms-standard' : 'font-ui-modern';

    return (
      <div className={`animate-stage-enter min-h-screen text-zinc-900 pb-20 ${boardBg} ${rootFont}`}>
        <header className={`sticky top-0 z-30 border-b px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 ${headerColor}`}>
          <div className="flex items-center gap-2.5">
            <Columns3 className="h-5 w-5" aria-hidden="true" />
            <span className="text-lg font-bold whitespace-nowrap">
              StageBoard
            </span>
            <span className="text-sm text-white/80">／ {areaDef.heading}</span>
          </div>
          <nav aria-label="ボード切替" className="flex flex-wrap gap-1.5">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    active
                      ? isNeutral
                        ? 'bg-white text-zinc-950 font-bold'
                        : 'bg-white text-[#026aa7] font-bold'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {area.label}
                </button>
              );
            })}
          </nav>
        </header>

        <main className="p-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {lanes.map(lane => (
              <section
                key={lane.key}
                className="flex flex-col rounded-xl border border-slate-300/70 bg-[#ebecf0] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${isNeutral ? 'bg-zinc-600' : lane.dotColor}`} />
                    <h2 className="text-base font-bold text-[#172b4d]">{lane.title}</h2>
                  </div>
                  <span className="rounded bg-white/80 px-2.5 py-0.5 text-sm font-bold text-slate-700 tabular-nums">
                    {lane.list.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {lane.list.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenItem(item)}
                      className={`ui-control w-full rounded-lg border p-3.5 text-left shadow-[0_1px_1px_rgba(9,30,66,0.22)] cursor-pointer ${
                        selectedItem?.id === item.id
                          ? 'border-2 border-[#026aa7] bg-sky-50'
                          : item.isArchived
                            ? 'border-slate-300 bg-slate-100 hover:border-slate-400'
                            : 'border-slate-200 bg-white hover:border-[#026aa7]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-sm text-slate-600 tabular-nums">
                        <span className="font-semibold">{item.statusLabel}</span>
                        <span className="font-ui-mono">{item.dateLabel}</span>
                      </div>
                      <div className="mt-1.5 text-base font-bold text-[#172b4d]">{item.title}</div>
                      <div className="mt-1 text-sm text-slate-600">{item.contextLabel}</div>
                      <div className={`mt-2.5 text-sm font-semibold ${isNeutral ? 'text-zinc-900' : 'text-[#026aa7]'}`}>
                        設定：{item.currentOption}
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
            className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-slate-950/40 p-4 pt-12 sm:p-8"
          >
            <div
              onClick={e => e.stopPropagation()}
              className="animate-panel-reveal relative w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl"
            >
              <button
                type="button"
                onClick={onBackToList}
                aria-label="モーダルを閉じる"
                className="ui-control absolute right-4 top-4 z-10 rounded-full border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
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
  // U03：Google Calendar Schedule View（サンセリフ＋統一ブルー系指標ドット）
  // ------------------------------------------------------------------
  const agendaItems = items.filter(i => {
    if (agendaFilter === 'urgent') return !i.isArchived && i.urgency === 'urgent';
    if (agendaFilter === 'normal') return !i.isArchived && i.urgency === 'normal';
    if (agendaFilter === 'done') return i.isArchived || i.urgency === 'done';
    return true;
  });

  return (
    <div
      className={`animate-stage-enter min-h-screen pb-20 ${
        isNeutral ? 'font-lms-standard bg-[#f6f6f5] text-zinc-900' : 'font-ui-modern bg-[#f8f9fa] text-[#3c4043]'
      }`}
    >
      <header className={`sticky top-0 z-30 border-b px-6 py-3.5 ${isNeutral ? 'border-zinc-300 bg-zinc-50' : 'border-[#dadce0] bg-white'}`}>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-lg text-white ${
                isNeutral ? 'bg-zinc-900' : 'bg-[#1a73e8]'
              }`}
            >
              <CalendarDays className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-bold text-[#202124]">
                CalendarPlan
              </span>
              <span className="ml-2.5 text-sm text-[#5f6368]">スケジュール一覧ビュー</span>
            </div>
          </div>

          <nav aria-label="領域メニュー" className="flex flex-wrap gap-1.5">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                    active
                      ? isNeutral
                        ? 'bg-zinc-900 text-white font-semibold'
                        : 'bg-[#e8f0fe] text-[#1967d2] font-semibold'
                      : 'text-[#5f6368] hover:bg-[#f1f3f4] hover:text-[#202124]'
                  }`}
                >
                  {area.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#202124]">{areaDef.heading}</h1>
            <p className="text-sm text-[#5f6368]">期限・実施日順のスケジュールリスト</p>
          </div>
          <div className="inline-flex rounded-lg border border-[#dadce0] bg-white p-1">
            {[
              { id: 'all' as const, label: 'すべて' },
              { id: 'urgent' as const, label: '優先・期限間近' },
              { id: 'normal' as const, label: '通常予定' },
              { id: 'done' as const, label: '完了・アーカイブ' }
            ].map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAgendaFilter(f.id)}
                className={`ui-control rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                  agendaFilter === f.id
                    ? isNeutral
                      ? 'bg-zinc-900 text-white'
                      : 'bg-[#1a73e8] text-white'
                    : 'text-[#5f6368] hover:bg-[#f1f3f4]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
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
          <div className="overflow-hidden rounded-xl border border-[#dadce0] bg-white divide-y divide-[#e8eaed]">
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
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-5 py-3 hover:bg-[#f8f9fa]"
                >
                  <div className="w-40 shrink-0 text-sm font-semibold text-[#5f6368] tabular-nums">
                    {item.dateLabel}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenItem(item)}
                    className={`ui-control flex flex-1 flex-wrap items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left cursor-pointer ${
                      item.isArchived
                        ? 'bg-[#f1f3f4] text-[#5f6368] hover:bg-[#e8eaed]'
                        : isNeutral
                          ? 'bg-white border border-zinc-200 hover:border-zinc-900'
                          : 'bg-[#e8f0fe]/45 hover:bg-[#d2e3fc]/70 text-[#202124]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`h-3 w-3 shrink-0 rounded-full ${dotClass}`} />
                      <div className="min-w-0">
                        <div className="text-base font-semibold text-[#202124]">{item.title}</div>
                        <div className="text-sm text-[#5f6368]">
                          {item.contextLabel} ・ {item.statusLabel}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm shrink-0">
                      {item.isArchived && (
                        <Archive className="h-4 w-4 text-[#5f6368]" aria-hidden="true" />
                      )}
                      <span className="rounded-md bg-white px-2.5 py-1 font-medium text-[#3c4043] border border-[#dadce0]">
                        {item.currentOption}
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
