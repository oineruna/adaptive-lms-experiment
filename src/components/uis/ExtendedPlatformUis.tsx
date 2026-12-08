import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bot,
  ChevronDown,
  ChevronRight,
  Folder,
  MessageCircle,
  Send
} from 'lucide-react';
import { DOMAIN_AREAS } from '../../data/uiCatalog';
import { pickCandidateItem } from '../../data/domainTasks';
import { SharedDetailPanel } from './SharedDetailPanel';
import type { AdaptiveUiViewProps } from './types';

export const ExtendedPlatformUis: React.FC<AdaptiveUiViewProps> = ({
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

  // U17: 会話内クイック選択状態・展開状態
  const [chatPickOption, setChatPickOption] = useState<string>('');
  const [chatBrowseAll, setChatBrowseAll] = useState<boolean>(false);
  const currentChatChoice =
    chatPickOption && candidate.options.includes(chatPickOption)
      ? chatPickOption
      : candidate.currentOption;

  // U19: 行内アコーディオン展開状態（画面遷移ゼロ）
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [inlineChoices, setInlineChoices] = useState<Record<string, string>>({});

  useEffect(() => {
    setExpandedRowId(null);
    const initial: Record<string, string> = {};
    items.forEach(item => {
      initial[item.id] = item.currentOption;
    });
    setInlineChoices(initial);
  }, [activeDomain, mission.id]);

  // ------------------------------------------------------------------
  // U16：macOS Finder 風 3列ミラーカラム階層ブラウザ（ColumnDesk：スチールブルー固有色）
  // ------------------------------------------------------------------
  if (uiId === 'u16') {
    const activeBadge = 'bg-[#1d4ed8] text-white';
    const rootFont = isNeutral ? 'font-lms-standard' : 'font-ui-modern';

    return (
      <div className={`animate-stage-enter min-h-screen bg-[#dce4f0] p-3 text-slate-900 flex flex-col ${rootFont}`}>
        <div className="mx-auto flex w-full max-w-[1380px] flex-1 flex-col overflow-hidden rounded-xl border border-blue-200 bg-white shadow-md">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-blue-200 bg-[#edf3fc] px-5 py-2.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-green-500" />
              </div>
              <span className="text-base font-bold text-[#1e3a8a]">
                ColumnDesk
              </span>
              <span className="text-sm text-slate-600">
                / 2026年度後期 / {areaDef.label}
                {selectedItem ? ` / ${selectedItem.title}` : ''}
              </span>
            </div>
            <span className="text-sm font-medium text-blue-800">3列カラム同期ナビ</span>
          </header>

          <div className="grid flex-1 grid-cols-1 divide-y divide-slate-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <nav data-ui-role="nav-container" aria-label="カラム領域メニュー" className="bg-[#f8f9fb] p-3 lg:col-span-3 flex flex-col">
              <div className="px-2.5 pb-2 text-sm font-bold text-zinc-500">領域フォルダ</div>
              <div className="my-auto space-y-1.5 py-2">
                {DOMAIN_AREAS.map(area => {
                  const active = area.id === activeDomain;
                  return (
                    <button
                      key={area.id}
                      type="button"
                      data-ui-role="nav-item"
                      data-ui-key={area.id}
                      onClick={() => onSelectDomain(area.id)}
                      className={`ui-control flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-semibold whitespace-nowrap cursor-pointer ${
                        active ? activeBadge : 'text-zinc-800 hover:bg-slate-200/70'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Folder className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{area.label}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 opacity-75" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </nav>

            <section data-ui-role="list-container" aria-label="項目リストカラム" className="bg-white p-2.5 lg:col-span-4 space-y-1">
              <div className="flex items-center justify-between px-2.5 pb-1 text-sm font-bold text-zinc-500">
                <span>{areaDef.label}の項目</span>
                <span className="tabular-nums">{items.length}件</span>
              </div>
              {items.map(item => {
                const active = selectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-ui-role="work-item"
                    data-ui-key={item.id}
                    onClick={() => onOpenItem(item)}
                    className={`ui-control flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left cursor-pointer ${
                      active
                        ? activeBadge
                        : item.isArchived
                          ? 'bg-slate-100/80 text-zinc-600 hover:bg-slate-200/70'
                          : 'text-zinc-900 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="truncate text-[15px] font-bold">{item.title}</span>
                      <span
                        className={`text-sm truncate ${
                          active ? 'text-white/90' : 'text-zinc-500'
                        }`}
                      >
                        {item.statusLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-sm font-semibold tabular-nums whitespace-nowrap ${
                          active ? 'text-white' : 'text-zinc-700'
                        }`}
                      >
                        {item.dateLabel}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </section>

            <main className="bg-[#fcfcfd] p-4 lg:col-span-5">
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
                <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-2">
                  <Folder className="h-8 w-8 text-slate-400" aria-hidden="true" />
                  <div className="text-base font-bold text-zinc-800">
                    中央カラムから項目を選択してください
                  </div>
                  <p className="text-sm text-zinc-500">
                    左の領域切替と中央の項目選択が，右の設定ペインとリアルタイムに連動します．
                  </p>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U17：ChatGPT 風 対話スレッドタスクアシスタント（CampusBot）
  // ------------------------------------------------------------------
  if (uiId === 'u17') {
    const bubbleAccent = isNeutral ? 'bg-zinc-900 text-white' : 'bg-teal-700 text-white';
    const optActive = isNeutral
      ? 'border-2 border-zinc-900 bg-zinc-100 text-zinc-950 font-bold'
      : 'border-2 border-teal-700 bg-teal-50 text-teal-950 font-bold';
    const rootFont = isNeutral ? 'font-lms-standard' : 'font-ui-rounded';

    return (
      <div className={`animate-stage-enter min-h-screen bg-[#edf6f3] text-zinc-900 pb-20 ${rootFont}`}>
        <header className="sticky top-0 z-30 border-b-2 border-teal-700 bg-white px-6 py-3.5">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${bubbleAccent}`}>
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <span className="text-base font-bold text-zinc-950">
                  CampusBot
                </span>
                <span className="ml-2 text-sm text-zinc-500">対話型履修サポート</span>
              </div>
            </div>
            <nav aria-label="チャット領域切替" className="flex flex-wrap gap-1.5">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => {
                      setChatBrowseAll(false);
                      onSelectDomain(area.id);
                    }}
                    className={`ui-control rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? bubbleAccent
                        : 'border border-slate-200 bg-slate-50 text-zinc-700 hover:bg-slate-100'
                    }`}
                  >
                    {area.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-3xl px-6 py-4 space-y-3.5">
          <div className="flex justify-end">
            <div className="max-w-lg rounded-2xl bg-slate-200 px-4 py-3 text-sm font-semibold text-zinc-900">
              「{areaDef.label}」の中で確認・設定が必要な項目を教えてください．
            </div>
          </div>

          {selectedItem ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-zinc-700">
                <MessageCircle
                  className={`h-4 w-4 ${isNeutral ? 'text-zinc-900' : 'text-teal-700'}`}
                  aria-hidden="true"
                />
                <span>選択された項目の設定画面を開きました</span>
              </div>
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
            <div className="flex items-start gap-3">
              <div
                className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${bubbleAccent}`}
              >
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>

              <div className="flex-1 space-y-4">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                  <div className="space-y-1">
                    <div
                      className={`text-sm font-bold ${
                        isNeutral ? 'text-zinc-900' : 'text-teal-800'
                      }`}
                    >
                      操作履歴からこちらが最優先候補と判定しました：
                    </div>
                    <h1 className="text-xl font-bold text-zinc-950">{candidate.title}</h1>
                    <p className="text-sm text-zinc-600 tabular-nums">
                      {candidate.contextLabel} ・ {candidate.dateLabel} ・ 現在：{candidate.currentOption}
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <div className="text-sm font-bold text-zinc-800">
                      {candidate.settingLabel}をこの返信から直接選びますか？
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {candidate.options.map(opt => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setChatPickOption(opt);
                            onOpenItem(candidate, { shortcut: true });
                          }}
                          className={`ui-control rounded-full border px-4 py-2 text-sm font-semibold cursor-pointer ${
                            currentChatChoice === opt
                              ? optActive
                              : 'border-slate-300 bg-white text-zinc-800 hover:bg-slate-50'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenItem(candidate, { shortcut: true });
                        onSubmitOption(candidate, currentChatChoice);
                      }}
                      className={`ui-control inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold whitespace-nowrap cursor-pointer ${bubbleAccent}`}
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>この候補設定を送信して保存</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatBrowseAll(prev => !prev)}
                      className="ui-control rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
                    >
                      {chatBrowseAll ? '全項目リストを畳む' : `他の${items.length}件もスレッドに表示`}
                    </button>
                  </div>
                </section>

                {chatBrowseAll && (
                  <section className="animate-panel-reveal rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                    <div className="text-sm font-bold text-zinc-700">
                      {areaDef.label}の全項目一覧（クリックで開く）
                    </div>
                    <div className="divide-y divide-slate-100">
                      {items.map(item => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onOpenItem(item)}
                          className={`ui-control flex w-full items-center justify-between gap-3 px-3 py-3 text-left rounded-lg cursor-pointer ${
                            item.isArchived ? 'bg-slate-50 text-zinc-600' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <div className="text-base font-bold text-zinc-950">{item.title}</div>
                            <div className="text-sm text-zinc-600 tabular-nums">
                              {item.contextLabel} ・ {item.dateLabel} ・ {item.statusLabel}
                            </div>
                          </div>
                          <span
                            className={`text-sm font-semibold whitespace-nowrap ${
                              isNeutral ? 'text-zinc-900' : 'text-teal-800'
                            }`}
                          >
                            開く
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U19：Notion Toggle / Linear Accordion 風 画面遷移ゼロ・行内展開UI（ToggleDesk：オリーブモス固有色）
  // ------------------------------------------------------------------
  const rootFont = isNeutral ? 'font-lms-standard' : 'font-ui-modern';

  return (
    <div className={`animate-stage-enter min-h-screen bg-[#f6f7f1] text-stone-900 pb-20 ${rootFont}`}>
      <header data-ui-role="nav-container" className="sticky top-0 z-30 border-b-2 border-[#3f6212] bg-[#fcfdf8] px-6 py-4">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-lg font-bold tracking-tight text-[#365314]">
              ToggleDesk
            </span>
            <span className="text-sm text-stone-500">行内トグル即時変更</span>
          </div>

          <nav aria-label="トグルメニュー" className="flex flex-wrap gap-1.5">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  data-ui-role="nav-item"
                  data-ui-key={area.id}
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control rounded-md px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#3f6212] text-white'
                      : 'text-stone-600 hover:bg-lime-100 hover:text-[#365314]'
                  }`}
                >
                  {area.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-4 space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-zinc-950">{areaDef.heading}</h1>
            <p className="text-sm text-zinc-600">項目をクリックするとその場で選択肢が開き，ページ遷移せず変更できます．</p>
          </div>
          <span className="font-ui-mono text-sm font-semibold text-zinc-500 tabular-nums">
            {items.length} items
          </span>
        </div>

        <div data-ui-role="list-container" className="divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
          {items.map((item, idx) => {
            const isOpen = expandedRowId === item.id;
            const picked = inlineChoices[item.id] ?? item.currentOption;

            return (
              <div key={item.id} data-ui-role="work-item" data-ui-key={item.id} className="bg-white">
                <button
                  type="button"
                  onClick={() => {
                    const next = isOpen ? null : item.id;
                    setExpandedRowId(next);
                    if (next) onOpenItem(item);
                  }}
                  className="ui-control flex w-full items-center justify-between gap-4 px-4 py-4 text-left hover:bg-zinc-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-zinc-800 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-zinc-500 shrink-0" aria-hidden="true" />
                    )}
                    <span className="font-ui-mono text-sm text-zinc-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="text-base font-bold text-zinc-950">{item.title}</div>
                      <div className="text-sm text-zinc-600">
                        {item.contextLabel} ・ 現在設定：{item.currentOption}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm tabular-nums shrink-0">
                    <span className="font-ui-mono text-zinc-500">{item.dateLabel}</span>
                    <span className="rounded bg-zinc-100 px-2.5 py-0.5 font-semibold text-zinc-800 whitespace-nowrap">
                      {item.statusLabel}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="animate-panel-reveal border-t border-zinc-100 bg-zinc-50/80 px-10 py-5 space-y-4">
                    <p className="text-sm leading-relaxed text-zinc-700">{item.description}</p>
                    {item.isArchived ? (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-zinc-300 bg-white px-4 py-3 text-sm">
                        <span className="font-medium text-zinc-800">
                          前年度（2025年度）の終了記録のため変更できません．
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedRowId(null)}
                          className="ui-control rounded-md border border-zinc-300 bg-white px-3.5 py-1.5 font-semibold text-zinc-800 hover:bg-zinc-100 cursor-pointer"
                        >
                          閉じる
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="text-sm font-bold text-zinc-900">
                          {item.settingLabel}（この場で選択して確定）
                        </div>
                        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={item.settingLabel}>
                          {item.options.map(opt => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setInlineChoices(prev => ({ ...prev, [item.id]: opt }))}
                              className={`ui-control rounded-md border px-3.5 py-2 text-sm font-semibold cursor-pointer ${
                                picked === opt
                                  ? 'border-[#3f6212] bg-[#3f6212] text-white'
                                  : 'border-stone-300 bg-white text-stone-800 hover:border-[#3f6212]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        {errorFeedback && (
                          <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
                            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{errorFeedback}</span>
                          </div>
                        )}
                        <div className="pt-1 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSubmitOption(item, picked)}
                            className="ui-control rounded-md bg-[#3f6212] px-4 py-2 text-sm font-semibold text-white hover:bg-[#365314] cursor-pointer"
                          >
                            確定して保存
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedRowId(null)}
                            className="ui-control rounded-md border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                          >
                            畳む
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};
