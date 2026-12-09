import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CircleDot,
  CornerDownLeft,
  Rows3,
  Search
} from 'lucide-react';
import { DOMAIN_AREAS } from '../../data/uiCatalog';
import { pickCandidateItem } from '../../data/domainTasks';
import { domainIcon } from './CoreNavUis';
import { SharedDetailPanel } from './SharedDetailPanel';
import type { AdaptiveUiViewProps } from './types';
import type { DomainAreaId, WorkItem } from '../../types/experiment';

export const DensityPaneUis: React.FC<AdaptiveUiViewProps> = ({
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

  const [issueTab, setIssueTab] = useState<'open' | 'closed'>('open');
  const [splitActiveId, setSplitActiveId] = useState<string>(items[0]?.id ?? '');
  const [tableChoices, setTableChoices] = useState<Record<string, string>>({});
  const [query, setQuery] = useState<string>('');
  const [commandHighlightId, setCommandHighlightId] = useState<string>('');

  useEffect(() => {
    setIssueTab('open');
    setSplitActiveId(items[0]?.id ?? '');
    const init: Record<string, string> = {};
    items.forEach(i => {
      init[i.id] = i.currentOption;
    });
    setTableChoices(init);
  }, [activeDomain, mission.id]);

  // ------------------------------------------------------------------
  // U04：GitHub Issues 風 トラッカー＋右プロパティ詳細（色統一：Slate＋Green）
  // ------------------------------------------------------------------
  if (uiId === 'u04') {
    const openItems = items.filter(i => !i.isArchived);
    const closedItems = items.filter(i => i.isArchived);
    const shownIssues = issueTab === 'open' ? openItems : closedItems;

    const rootFont = isNeutral ? 'font-lms-standard' : 'font-ui-modern';
    const activeUnderline = isNeutral
      ? 'border-b-2 border-zinc-900 text-[#1f2328] font-semibold'
      : 'border-b-2 border-[#1f883d] text-[#1f2328] font-semibold';

    return (
      <div className={`animate-stage-enter min-h-screen bg-white text-[#1f2328] pb-20 ${rootFont}`}>
        <header
          className={`sticky top-0 z-30 border-b px-6 pt-4 ${
            isNeutral
              ? 'border-[#d0d7de] bg-[#f6f8fa] text-[#1f2328]'
              : 'border-slate-700 bg-[#24292f] text-white'
          }`}
        >
          <div className="mx-auto max-w-5xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-base">
                <span className={`font-ui-mono font-semibold ${isNeutral ? 'text-[#656d76]' : 'text-slate-300'}`}>
                  campus-2026
                </span>
                <span className={isNeutral ? 'text-[#656d76]' : 'text-slate-400'}>/</span>
                <span className={`font-bold ${isNeutral ? 'text-[#1f2328]' : 'text-white'}`}>
                  IssueTrack
                </span>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-sm ${
                  isNeutral
                    ? 'border-[#d0d7de] bg-white text-[#656d76]'
                    : 'border-slate-600 bg-slate-800 text-slate-200'
                }`}
              >
                Public Tracker
              </span>
            </div>

            <nav aria-label="リポジトリタブ" className="flex flex-wrap gap-1">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control inline-flex items-center gap-2 px-3.5 py-2.5 text-sm whitespace-nowrap cursor-pointer ${
                      active
                        ? isNeutral
                          ? activeUnderline
                          : 'border-b-2 border-[#f78166] font-semibold text-white'
                        : isNeutral
                          ? 'text-[#656d76] hover:text-[#1f2328]'
                          : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                    <span>{area.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-6 py-4 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="text-xl font-semibold text-[#1f2328]">{areaDef.heading}</h1>
              <p className="text-sm text-[#656d76]">{areaDef.subtitle}</p>
            </div>
            <span className="font-ui-mono text-sm text-[#656d76] tabular-nums">
              {openItems.length} 件表示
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
            <div className="overflow-hidden rounded-md border border-[#d0d7de] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 text-sm">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setIssueTab('open')}
                    className={`ui-control inline-flex items-center gap-1.5 cursor-pointer ${
                      issueTab === 'open'
                        ? 'font-bold text-[#1f2328]'
                        : 'text-[#656d76] hover:text-[#1f2328]'
                    }`}
                  >
                    <CircleDot
                      className={`h-4 w-4 ${isNeutral ? 'text-zinc-900' : 'text-[#1a7f37]'}`}
                      aria-hidden="true"
                    />
                    <span>{openItems.length} Open（2026年度）</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIssueTab('closed')}
                    className={`ui-control inline-flex items-center gap-1.5 cursor-pointer ${
                      issueTab === 'closed'
                        ? 'font-bold text-[#1f2328]'
                        : 'text-[#656d76] hover:text-[#1f2328]'
                    }`}
                  >
                    <span>{closedItems.length} Closed（前年度）</span>
                  </button>
                </div>
                <span className="text-[#656d76]">項目をクリックして Issue 詳細へ</span>
              </div>

              <div className="divide-y divide-[#d0d7de]">
                {shownIssues.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenItem(item)}
                    className="ui-control flex w-full flex-wrap items-center justify-between gap-4 px-4 py-3 text-left hover:bg-[#f6f8fa] cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <CircleDot
                        className={`mt-1 h-4 w-4 shrink-0 ${
                          item.isArchived
                            ? 'text-[#656d76]'
                            : isNeutral
                              ? 'text-zinc-900'
                              : 'text-[#1a7f37]'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-semibold text-[#1f2328]">
                            {item.title}
                          </span>
                          <span className="rounded-full border border-[#d0d7de] bg-[#f6f8fa] px-2 py-0.5 text-sm font-medium text-[#1f2328]">
                            {item.statusLabel}
                          </span>
                        </div>
                        <div className="font-ui-mono text-sm text-[#656d76] tabular-nums">
                          #{String(idx + 1).padStart(2, '0')} · {item.contextLabel} · 現在：{item.currentOption}
                        </div>
                      </div>
                    </div>
                    <div className="font-ui-mono text-sm text-[#656d76] tabular-nums shrink-0">
                      {item.dateLabel}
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
  // U05：Outlook Web 風 常設3ペインメールクライアント（SplitMail）
  // ------------------------------------------------------------------
  if (uiId === 'u05') {
    const activeItem = items.find(i => i.id === splitActiveId) ?? items[0];
    const railClass = isNeutral ? 'bg-slate-900' : 'bg-[#004578]';
    const selectedAccentBg = isNeutral
      ? 'bg-zinc-100 font-semibold border-y border-zinc-200'
      : 'bg-[#eff6fc] font-semibold';
    const rootFont = isNeutral ? 'font-lms-standard' : 'font-ui-modern';

    return (
      <div className={`animate-stage-enter flex min-h-screen bg-white text-[#252423] ${rootFont}`}>
        <aside data-ui-role="nav-container" className={`w-44 shrink-0 text-white flex flex-col justify-between py-5 ${railClass}`}>
          <div className="space-y-4">
            <div className="text-base font-bold tracking-tight text-white/95 px-4">
              {isNeutral ? 'Academic' : 'SplitMail'}
            </div>
            <nav aria-label="領域メニュー" className="w-full px-2.5 space-y-1.5">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control flex w-full items-center gap-2.5 rounded-lg py-2.5 px-3 text-left text-sm font-medium whitespace-nowrap cursor-pointer ${
                      active ? 'bg-white text-zinc-950 font-bold' : 'text-white/90 hover:bg-white/15'
                    }`}
                  >
                    {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                    <span>{area.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="px-4 text-sm text-white/60">常設3ペイン</div>
        </aside>

        <section className="w-80 lg:w-96 shrink-0 border-r border-[#edebe9] bg-white flex flex-col">
          <div className="border-b border-[#edebe9] bg-[#faf9f8] px-4 py-3 flex items-baseline justify-between gap-2">
            <h1 className="text-base font-bold text-[#252423]">{areaDef.label} 一覧</h1>
            <span className="text-sm text-[#605e5c] tabular-nums">{items.length}件</span>
          </div>
          <div data-ui-role="list-container" className="flex-1 divide-y divide-[#edebe9] overflow-y-auto pb-2">
            {items.map(item => {
              const current = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  onClick={() => {
                    setSplitActiveId(item.id);
                    onOpenItem(item);
                  }}
                  className={`ui-control w-full px-4 py-3 text-left cursor-pointer ${
                    current ? selectedAccentBg : 'hover:bg-[#f3f2f1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-1.5 min-w-0">
                      {!item.isArchived && (
                        <span
                          className={`h-2 w-2 rounded-full shrink-0 ${
                            isNeutral ? 'bg-zinc-900' : 'bg-[#0f6cbd]'
                          }`}
                        />
                      )}
                      <span className="text-[15px] font-bold text-[#252423] truncate">{item.title}</span>
                    </span>
                    <span className="text-sm font-semibold text-[#605e5c] tabular-nums whitespace-nowrap shrink-0">
                      {item.dateLabel}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2 text-sm text-[#605e5c]">
                    <span className="truncate">{item.contextLabel}</span>
                    <span className="whitespace-nowrap shrink-0">{item.statusLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <main className="flex-1 bg-[#faf9f8] p-5 pb-6">
          {activeItem ? (
            <div className="max-w-2xl rounded-lg border border-[#edebe9] bg-white p-5">
              <SharedDetailPanel
                item={activeItem}
                uiId={uiId}
                chromeMode={chromeMode}
                errorFeedback={errorFeedback}
                onBack={() => setSplitActiveId(items[0]?.id ?? '')}
                onSubmitOption={onSubmitOption}
              />
            </div>
          ) : null}
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U06：1ページ完結・10行コンパクトテーブル＋各行セレクト＆保存（U06案1・ボタン数1/5・スクロール0）
  // ------------------------------------------------------------------
  if (uiId === 'u06') {
    const applyBtn = 'bg-[#0f766e] hover:bg-[#115e59]';

    return (
      <div
        className={`animate-stage-enter min-h-screen bg-[#f0f7f6] text-zinc-900 pb-4 ${
          isNeutral ? 'font-lms-standard' : 'font-ui-modern'
        }`}
      >
        <header data-ui-role="nav-container" className="sticky top-0 z-30 border-b border-teal-900 bg-[#134e4a] text-white px-5 py-2">
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-2.5 justify-self-start">
              <Rows3 className="h-5 w-5 text-teal-200 shrink-0" aria-hidden="true" />
              <span className="text-base font-bold whitespace-nowrap">InlineTable</span>
            </div>

            <nav aria-label="インライン領域メニュー" className="flex flex-wrap items-center justify-center gap-1.5 justify-self-center">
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
                      active ? 'bg-white text-teal-950 font-bold' : 'text-teal-100 hover:bg-teal-800'
                    }`}
                  >
                    {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                    <span>{area.label}</span>
                  </button>
                );
              })}
            </nav>

            <span className="hidden lg:inline-block justify-self-end text-sm text-teal-100 whitespace-nowrap">
              1画面完結テーブル
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1380px] px-5 py-3 space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="text-lg font-bold text-zinc-950">{areaDef.heading}</h1>
              <span className="text-sm text-zinc-600">
                対象行のプルダウンで操作を選び，右端の「保存」を押してください（画面遷移なし）
              </span>
            </div>
            <span className="text-sm font-semibold text-teal-900 tabular-nums whitespace-nowrap">
              全 {items.length} 件
            </span>
          </div>

          {errorFeedback && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-900">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorFeedback}</span>
            </div>
          )}

          <div
            data-ui-role="list-container"
            className="overflow-x-auto rounded-xl border border-teal-200 bg-white shadow-2xs"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-teal-200 bg-[#e6f3f1] text-teal-950">
                  <th className="py-2 pl-4 pr-3 font-bold whitespace-nowrap">項目名</th>
                  <th className="py-2 px-3 font-bold">科目・内容</th>
                  <th className="py-2 px-3 font-bold whitespace-nowrap">状態・期限</th>
                  <th className="py-2 pl-3 pr-4 font-bold whitespace-nowrap text-right">操作（その場で保存）</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item, idx) => {
                  const chosen = tableChoices[item.id] ?? item.currentOption;
                  const isCommentTask = item.statusLabel === 'コメントあり';
                  return (
                    <tr
                      key={item.id}
                      data-ui-role="work-item"
                      data-ui-key={item.id}
                      className="hover:bg-teal-50/40"
                    >
                      <td className="py-2 pl-4 pr-3 whitespace-nowrap align-middle">
                        <span className="mr-2 text-sm text-zinc-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[15px] font-bold text-zinc-950">{item.title}</span>
                      </td>
                      <td className="py-2 px-3 align-middle">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                          <span className="font-semibold text-zinc-700 whitespace-nowrap">
                            {item.contextLabel}
                          </span>
                          <span
                            className={
                              isCommentTask
                                ? 'rounded bg-teal-50 border border-teal-200 px-2 py-0.5 font-semibold text-teal-950'
                                : 'text-zinc-600'
                            }
                          >
                            {item.description}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap align-middle">
                        <div className="inline-flex items-center gap-2">
                          <span className="rounded bg-teal-50 px-2 py-0.5 text-sm font-semibold text-teal-900">
                            {item.statusLabel}
                          </span>
                          <span className="text-sm font-bold text-[#0f766e] tabular-nums">
                            {item.dateLabel}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 pl-3 pr-4 whitespace-nowrap align-middle text-right">
                        {item.isArchived ? (
                          <span className="text-sm font-medium text-zinc-500">変更不可</span>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-2">
                            <select
                              aria-label={`${item.title}の設定`}
                              value={chosen}
                              onChange={e => {
                                onOpenItem(item);
                                setTableChoices(prev => ({ ...prev, [item.id]: e.target.value }));
                              }}
                              className="ui-control rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-zinc-900 focus:border-[#0f766e] focus:outline-none cursor-pointer"
                            >
                              {item.options.map(opt => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => onSubmitOption(item, chosen)}
                              className={`ui-control rounded-lg px-3.5 py-1.5 text-sm font-bold text-white whitespace-nowrap cursor-pointer ${applyBtn}`}
                            >
                              保存
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U07：Raycast / Spotlight 風 Cmd+K コマンド起動パレット
  // ------------------------------------------------------------------
  const recommendedAll = pickCandidateItem(allItems, mission, mission.domain, isHit);
  const normalizedQuery = query.trim().toLowerCase();
  const matchedList: WorkItem[] = normalizedQuery
    ? allItems.filter(
        i =>
          i.title.toLowerCase().includes(normalizedQuery) ||
          i.contextLabel.toLowerCase().includes(normalizedQuery) ||
          i.dateLabel.toLowerCase().includes(normalizedQuery) ||
          i.statusLabel.toLowerCase().includes(normalizedQuery)
      )
    : [recommendedAll, ...items.filter(i => i.id !== recommendedAll.id)];

  const activePreview =
    selectedItem ??
    matchedList.find(i => i.id === commandHighlightId) ??
    matchedList[0] ??
    recommendedAll;

  const domainBadgeLabel: Record<DomainAreaId, string> = {
    announcements: '教務連絡',
    courses: '受講科目',
    submissions: '提出物',
    evaluations: '成績',
    alerts: '通知'
  };

  return (
    <div
      className={`animate-stage-enter min-h-screen bg-[#ebe6df] px-6 py-5 pb-20 text-stone-900 ${
        isNeutral ? 'font-lms-standard' : 'font-ui-modern'
      }`}
    >
      <div className="mx-auto max-w-5xl rounded-xl border border-stone-300 bg-white overflow-hidden shadow-lg">
        <div className="border-b border-stone-700 px-5 py-3 flex flex-wrap items-center justify-between gap-3 bg-[#292524] text-stone-100">
          <div className="flex items-center gap-2.5">
            {!isNeutral && (
              <span className="font-ui-mono rounded border border-orange-500/60 bg-[#c2410c] px-2 py-0.5 text-sm font-semibold text-white">
                Cmd+K
              </span>
            )}
            <span className="text-sm font-bold text-white">
              Command Bar — 横断ランチャー
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain && !normalizedQuery;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => {
                    onSelectDomain(area.id);
                    setQuery('');
                  }}
                  className={`ui-control rounded-md px-3 py-1 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#c2410c] text-white'
                      : 'border border-stone-600 bg-stone-800 text-stone-200 hover:bg-stone-700 hover:text-white'
                  }`}
                >
                  {area.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-b border-stone-200 px-5 py-3.5 flex items-center gap-3 bg-[#faf8f5]">
          <Search className="h-5 w-5 shrink-0 text-[#c2410c]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="科目名・課題名・通知名を入力して全領域から即検索..."
            className="w-full bg-transparent text-base font-medium text-stone-950 placeholder:text-stone-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="ui-control rounded-md px-3 py-1 text-sm font-medium text-stone-600 hover:bg-stone-200 whitespace-nowrap cursor-pointer"
            >
              クリア
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="divide-y divide-stone-100 border-r border-stone-200 lg:col-span-6 max-h-[540px] overflow-y-auto">
            {matchedList.length === 0 ? (
              <div className="p-6 text-sm text-stone-600">
                一致する項目がありません．キーワードを短くするか上の領域ボタンをお試しください．
              </div>
            ) : (
              matchedList.map((item, idx) => {
                const isFirstCandidate = !normalizedQuery && idx === 0;
                const focused = activePreview?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCommandHighlightId(item.id);
                      onOpenItem(item, { shortcut: isFirstCandidate });
                    }}
                    className={`ui-control flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left cursor-pointer ${
                      focused ? 'bg-orange-50 border-l-4 border-l-[#c2410c]' : 'hover:bg-stone-50'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-stone-200/80 px-2 py-0.5 text-sm font-semibold text-stone-700 whitespace-nowrap">
                          {domainBadgeLabel[item.domain]}
                        </span>
                        {isFirstCandidate && (
                          <span className="rounded bg-[#c2410c] px-2 py-0.5 text-sm font-semibold text-white whitespace-nowrap">
                            予測候補
                          </span>
                        )}
                      </div>
                      <div className="text-base font-bold text-stone-950">{item.title}</div>
                      <div className="text-sm text-stone-600">{item.contextLabel}</div>
                    </div>
                    <CornerDownLeft className="h-4 w-4 shrink-0 text-[#c2410c]" aria-hidden="true" />
                  </button>
                );
              })
            )}
          </div>

          <div className="bg-[#faf8f5] p-6 lg:col-span-6">
            {activePreview ? (
              <SharedDetailPanel
                item={activePreview}
                uiId={uiId}
                chromeMode={chromeMode}
                errorFeedback={errorFeedback}
                onBack={onBackToList}
                onSubmitOption={onSubmitOption}
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
