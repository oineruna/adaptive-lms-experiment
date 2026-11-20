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
  }, [activeDomain, items]);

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
      <div className={`animate-stage-enter min-h-screen bg-white text-[#1f2328] pb-28 ${rootFont}`}>
        <header className="border-b border-[#d0d7de] bg-[#f6f8fa] px-6 pt-4">
          <div className="mx-auto max-w-5xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-base">
                <span className="font-ui-mono font-semibold text-[#656d76]">campus-2026</span>
                <span className="text-[#656d76]">/</span>
                <span className="font-bold text-[#1f2328]">
                  {isNeutral ? 'Academic Desk' : 'IssueTrack'}
                </span>
              </div>
              <span className="rounded-full border border-[#d0d7de] bg-white px-2.5 py-0.5 text-sm text-[#656d76]">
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
                      active ? activeUnderline : 'text-[#656d76] hover:text-[#1f2328]'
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

        <main className="mx-auto max-w-5xl px-6 py-7 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="text-xl font-semibold text-[#1f2328]">{areaDef.heading}</h1>
              <p className="text-sm text-[#656d76]">{areaDef.subtitle}</p>
            </div>
            <span className="font-ui-mono text-sm text-[#656d76] tabular-nums">
              {openItems.length} Open · {closedItems.length} Archived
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
        <aside className={`w-24 shrink-0 text-white flex flex-col items-center py-5 space-y-4 ${railClass}`}>
          <div className="text-sm font-bold tracking-tight text-white/95 text-center px-2">
            {isNeutral ? 'Academic' : 'SplitMail'}
          </div>
          <nav aria-label="細身アイコンメニュー" className="w-full px-2 space-y-1.5">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              const shortRailLabel: Record<DomainAreaId, string> = {
                announcements: '連絡',
                courses: '科目',
                submissions: '課題',
                evaluations: '成績',
                alerts: '通知'
              };
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control flex w-full flex-col items-center gap-1 rounded-lg py-2.5 px-1 text-sm font-medium whitespace-nowrap cursor-pointer ${
                    active ? 'bg-white text-zinc-950 font-bold' : 'text-white/85 hover:bg-white/15'
                  }`}
                >
                  {domainIcon(area.id, 'h-5 w-5')}
                  <span>{shortRailLabel[area.id]}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="w-80 lg:w-96 shrink-0 border-r border-[#edebe9] bg-white flex flex-col">
          <div className="border-b border-[#edebe9] bg-[#faf9f8] px-4 py-3.5">
            <h1 className="text-lg font-bold text-[#252423]">{areaDef.label} 受信ボックス</h1>
            <p className="text-sm text-[#605e5c]">{areaDef.heading}</p>
          </div>
          <div className="flex-1 divide-y divide-[#edebe9] overflow-y-auto pb-28">
            {items.map(item => {
              const current = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSplitActiveId(item.id);
                    onOpenItem(item);
                  }}
                  className={`ui-control w-full px-4 py-3.5 text-left cursor-pointer ${
                    current ? selectedAccentBg : 'hover:bg-[#f3f2f1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-sm text-[#605e5c] tabular-nums">
                    <span className="flex items-center gap-2 font-semibold">
                      {!item.isArchived && (
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isNeutral ? 'bg-zinc-900' : 'bg-[#0f6cbd]'
                          }`}
                        />
                      )}
                      <span>{item.statusLabel}</span>
                    </span>
                    <span className="whitespace-nowrap">{item.dateLabel}</span>
                  </div>
                  <div className="mt-1 text-base font-bold text-[#252423]">{item.title}</div>
                  <div className="text-sm text-[#605e5c]">{item.contextLabel}</div>
                </button>
              );
            })}
          </div>
        </section>

        <main className="flex-1 bg-[#faf9f8] p-8 pb-28">
          {activeItem ? (
            <div className="max-w-2xl rounded-lg border border-[#edebe9] bg-white p-6">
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
  // U06：Airtable / Sheets 風 高密度データ台帳
  // ------------------------------------------------------------------
  if (uiId === 'u06') {
    const applyBtn = 'bg-zinc-900 hover:bg-zinc-800';

    return (
      <div
        className={`animate-stage-enter min-h-screen bg-[#f6f6f5] text-zinc-900 pb-28 ${
          isNeutral ? 'font-lms-standard' : 'font-ui-modern'
        }`}
      >
        <header className="border-b border-zinc-300 bg-slate-900 text-white px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Rows3 className="h-5 w-5" aria-hidden="true" />
            <span className="text-base font-bold whitespace-nowrap">
              {isNeutral ? 'Academic Desk' : 'RegSheet Pro'}
            </span>
          </div>
          <nav aria-label="台帳メニュー" className="flex flex-wrap gap-1.5">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control rounded-md px-3 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    active ? 'bg-white text-zinc-950' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {area.label}
                </button>
              );
            })}
          </nav>
        </header>

        <main className="w-full px-6 py-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-zinc-950">{areaDef.heading}（台帳表示）</h1>
              <p className="text-sm text-zinc-600">各行右端から設定を選びそのまま保存できます</p>
            </div>
            <span className="font-ui-mono text-sm font-semibold text-zinc-600 tabular-nums">
              ROWS: {items.length}
            </span>
          </div>

          {errorFeedback && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-900">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorFeedback}</span>
            </div>
          )}

          <div className="overflow-x-auto rounded-lg border border-zinc-300 bg-white">
            <table className="w-full border-collapse text-left text-sm tabular-nums">
              <thead className="border-b border-zinc-300 bg-zinc-100 text-zinc-800">
                <tr>
                  <th className="font-ui-mono px-4 py-3 font-bold whitespace-nowrap">ID</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">状態</th>
                  <th className="px-4 py-3 font-bold">項目名</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">区分・担当</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">期日・状況</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">設定変更・直接保存</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {items.map((item, idx) => {
                  const chosen = tableChoices[item.id] ?? item.currentOption;
                  return (
                    <tr
                      key={item.id}
                      className={idx % 2 === 1 ? 'bg-zinc-50/70' : 'bg-white'}
                    >
                      <td className="font-ui-mono px-4 py-3 text-zinc-500 whitespace-nowrap">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="px-4 py-3 font-semibold text-zinc-800 whitespace-nowrap">
                        {item.statusLabel}
                      </td>
                      <td className="px-4 py-3 font-bold text-zinc-950">{item.title}</td>
                      <td className="px-4 py-3 text-zinc-600 whitespace-nowrap">
                        {item.contextLabel}
                      </td>
                      <td className="font-ui-mono px-4 py-3 text-zinc-700 whitespace-nowrap">
                        {item.dateLabel}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {item.isArchived ? (
                          <span className="text-zinc-500 font-medium">前年度記録・変更不可</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`${item.title}の設定`}
                              value={chosen}
                              onFocus={() => onOpenItem(item)}
                              onChange={e =>
                                setTableChoices(prev => ({ ...prev, [item.id]: e.target.value }))
                              }
                              className="rounded-md border border-zinc-400 bg-white px-2.5 py-1.5 text-sm font-medium text-zinc-900"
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
                              className={`ui-control rounded-md px-3 py-1.5 text-sm font-semibold text-white whitespace-nowrap cursor-pointer ${applyBtn}`}
                            >
                              反映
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
          i.contextLabel.toLowerCase().includes(normalizedQuery)
      )
    : [recommendedAll, ...allItems.filter(i => i.id !== recommendedAll.id)].slice(0, 10);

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
      className={`animate-stage-enter min-h-screen bg-[#e7e5e0] px-6 py-10 pb-28 text-zinc-900 ${
        isNeutral ? 'font-lms-standard' : 'font-ui-modern'
      }`}
    >
      <div className="mx-auto max-w-5xl rounded-xl border border-zinc-300 bg-white overflow-hidden shadow-lg">
        <div className="border-b border-zinc-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 bg-zinc-50">
          <div className="flex items-center gap-2.5">
            {!isNeutral && (
              <span className="font-ui-mono rounded border border-zinc-300 bg-white px-2 py-0.5 text-sm font-semibold text-zinc-700">
                Cmd+K
              </span>
            )}
            <span className="text-sm font-bold text-zinc-900">
              {isNeutral ? 'Academic Desk — 横断コマンド' : 'Command Bar — 横断ランチャー'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DOMAIN_AREAS.map(area => (
              <button
                key={area.id}
                type="button"
                onClick={() => {
                  onSelectDomain(area.id);
                  setQuery('');
                }}
                className="ui-control rounded-md border border-zinc-300 bg-white px-3 py-1 text-sm font-medium text-zinc-700 hover:border-zinc-900 hover:text-zinc-950 whitespace-nowrap cursor-pointer"
              >
                {area.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-b border-zinc-200 px-5 py-3.5 flex items-center gap-3">
          <Search className="h-5 w-5 shrink-0 text-zinc-700" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="科目名・課題名・通知名を入力して全領域から即検索..."
            className="w-full text-base font-medium text-zinc-950 placeholder:text-zinc-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="ui-control rounded-md px-3 py-1 text-sm font-medium text-zinc-600 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
            >
              クリア
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="divide-y divide-zinc-100 border-r border-zinc-200 lg:col-span-6 max-h-[540px] overflow-y-auto">
            {matchedList.length === 0 ? (
              <div className="p-6 text-sm text-zinc-600">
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
                      focused ? 'bg-zinc-100' : 'hover:bg-zinc-50'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-zinc-200/80 px-2 py-0.5 text-sm font-semibold text-zinc-700 whitespace-nowrap">
                          {domainBadgeLabel[item.domain]}
                        </span>
                        {isFirstCandidate && (
                          <span className="rounded bg-zinc-900 px-2 py-0.5 text-sm font-semibold text-white whitespace-nowrap">
                            予測候補
                          </span>
                        )}
                      </div>
                      <div className="text-base font-bold text-zinc-950">{item.title}</div>
                      <div className="text-sm text-zinc-600">{item.contextLabel}</div>
                    </div>
                    <CornerDownLeft className="h-4 w-4 shrink-0 text-zinc-700" aria-hidden="true" />
                  </button>
                );
              })
            )}
          </div>

          <div className="bg-zinc-50/70 p-6 lg:col-span-6">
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
