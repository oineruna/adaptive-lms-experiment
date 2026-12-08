import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Archive,
  ChevronLeft,
  ChevronRight,
  Layers,
  PanelRight,
  Sliders,
  Square,
  Terminal,
  X
} from 'lucide-react';
import { DOMAIN_AREAS } from '../../data/uiCatalog';
import { domainIcon } from './CoreNavUis';
import type { AdaptiveUiViewProps } from './types';
import type { WorkItem } from '../../types/experiment';

function metricUnitLabel(domain: WorkItem['domain']): string {
  switch (domain) {
    case 'evaluations':
      return '得点';
    case 'courses':
      return '時限';
    case 'submissions':
      return '締切';
    case 'announcements':
      return '日時';
    case 'alerts':
      return '区分';
  }
}

export const ModernParadigmUis: React.FC<AdaptiveUiViewProps> = ({
  uiId,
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
  const [chosenOption, setChosenOption] = useState<string>(selectedItem?.currentOption ?? '');
  const [darkActiveId, setDarkActiveId] = useState<string>(items[0]?.id ?? '');

  useEffect(() => {
    if (selectedItem) {
      setChosenOption(selectedItem.currentOption);
    }
  }, [selectedItem?.id, selectedItem?.currentOption]);

  useEffect(() => {
    const first = items[0];
    setDarkActiveId(first?.id ?? '');
    if (uiId === 'u28' && first && !selectedItem) {
      setChosenOption(first.currentOption);
    }
  }, [uiId, activeDomain, items[0]?.id]);

  // ------------------------------------------------------------------
  // U27：ネオブルータリズム型（BrutalBlock：太黒枠＋ハード影＋ポスター配色）
  // ------------------------------------------------------------------
  if (uiId === 'u27') {
    return (
      <div className="font-ui-modern animate-stage-enter min-h-screen bg-[#fdf6e3] text-[#111111] pb-20">
        <header data-ui-role="nav-container" className="sticky top-0 z-30 border-b-2 border-[#111111] bg-[#fffbeb] px-6 py-3">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center border-2 border-[#111111] bg-[#facc15] shadow-[3px_3px_0_#111111]">
                <Square className="h-4 w-4 text-[#111111]" aria-hidden="true" />
              </span>
              <div>
                <span className="text-lg font-bold tracking-tight text-[#111111] whitespace-nowrap">
                  BrutalBlock
                </span>
                <span className="ml-2.5 text-sm font-medium text-stone-700 whitespace-nowrap">
                  太枠ポスター・高コントラストブロック型
                </span>
              </div>
            </div>

            <nav aria-label="ブルータル領域ナビ" className="flex flex-wrap gap-2">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control inline-flex items-center gap-1.5 border-2 border-[#111111] px-3.5 py-1.5 text-sm font-bold whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#facc15] text-[#111111] shadow-[3px_3px_0_#111111]'
                        : 'bg-white text-[#111111] hover:bg-[#fef08a]'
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

        <main className="mx-auto max-w-6xl px-6 py-4 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#111111] pb-2.5">
            <div>
              <h1 className="text-xl font-bold text-[#111111]">{areaDef.heading}</h1>
              <p className="text-sm font-medium text-stone-700">{areaDef.subtitle}</p>
            </div>
            <span className="border-2 border-[#111111] bg-[#e11d48] px-3 py-0.5 font-ui-mono text-sm font-bold text-white shadow-[2px_2px_0_#111111] tabular-nums whitespace-nowrap">
              {items.length} ITEMS
            </span>
          </div>

          {selectedItem ? (
            <div className="animate-panel-reveal grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_1fr] items-start">
              <div className="border-2 border-[#111111] bg-white p-6 shadow-[5px_5px_0_#111111] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111] pb-3">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="border-2 border-[#111111] bg-[#facc15] px-2.5 py-0.5 font-bold whitespace-nowrap">
                      {selectedItem.statusLabel}
                    </span>
                    <span className="font-ui-mono font-bold text-stone-800 tabular-nums whitespace-nowrap">
                      {metricUnitLabel(selectedItem.domain)}：{selectedItem.dateLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onBackToList}
                    className="ui-control inline-flex items-center gap-1 border-2 border-[#111111] bg-[#fdf6e3] px-3 py-1 text-sm font-bold text-[#111111] hover:bg-[#fef08a] whitespace-nowrap cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>一覧へ戻る</span>
                  </button>
                </div>

                <div>
                  <div className="text-sm font-bold text-stone-600">{selectedItem.contextLabel}</div>
                  <h2 className="mt-1 text-2xl font-bold text-[#111111]">{selectedItem.title}</h2>
                </div>
                <p className="text-base leading-relaxed text-stone-800">{selectedItem.description}</p>
              </div>

              <aside className="border-2 border-[#111111] bg-[#fffbeb] p-5 shadow-[5px_5px_0_#111111] space-y-4">
                <div className="border-b-2 border-[#111111] pb-2.5">
                  <div className="text-base font-bold text-[#111111]">{selectedItem.settingLabel}</div>
                  <div className="text-sm font-medium text-stone-700">
                    現在値：<strong>{selectedItem.currentOption}</strong>
                  </div>
                </div>

                {selectedItem.isArchived ? (
                  <div className="border-2 border-[#111111] bg-stone-100 p-3 text-sm font-bold">
                    終了済み記録のため変更できません．
                  </div>
                ) : (
                  <>
                    <div className="space-y-2" role="radiogroup" aria-label={selectedItem.settingLabel}>
                      {selectedItem.options.map(opt => {
                        const active = chosenOption === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setChosenOption(opt)}
                            className={`ui-control flex w-full items-center justify-between border-2 border-[#111111] px-3.5 py-2.5 text-left text-sm font-bold cursor-pointer ${
                              active
                                ? 'bg-[#facc15] text-[#111111] shadow-[3px_3px_0_#111111]'
                                : 'bg-white text-[#111111] hover:bg-[#fef9c3]'
                            }`}
                          >
                            <span>{opt}</span>
                            <span className="text-sm font-bold">{active ? '選択中' : ''}</span>
                          </button>
                        );
                      })}
                    </div>

                    {errorFeedback && (
                      <div className="flex items-center gap-2 border-2 border-[#111111] bg-rose-100 px-3 py-2 text-sm font-bold text-rose-950">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{errorFeedback}</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onSubmitOption(selectedItem, chosenOption)}
                      className="ui-control w-full border-2 border-[#111111] bg-[#e11d48] px-4 py-2.5 text-base font-bold text-white shadow-[3px_3px_0_#111111] hover:bg-[#be123c] cursor-pointer"
                    >
                      この内容で確定する
                    </button>
                  </>
                )}
              </aside>
            </div>
          ) : (
            <div data-ui-role="list-container" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {items.map(item => (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  onClick={() => onOpenItem(item)}
                  className="ui-control flex flex-col justify-between gap-3 border-2 border-[#111111] bg-white p-4 text-left shadow-[4px_4px_0_#111111] hover:bg-[#fef9c3] cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="border border-[#111111] bg-[#facc15] px-2 py-0.5 font-bold text-[#111111] whitespace-nowrap">
                        {item.statusLabel}
                      </span>
                      <span className="font-ui-mono font-bold text-[#111111] tabular-nums whitespace-nowrap">
                        {item.dateLabel}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#111111]">{item.title}</h2>
                    <p className="text-sm font-medium text-stone-700">{item.contextLabel}</p>
                  </div>
                  <div className="flex items-center justify-between border-t-2 border-[#111111] pt-2.5 text-sm font-bold">
                    <span>現在：{item.currentOption}</span>
                    <span className="inline-flex items-center gap-1 text-[#e11d48] whitespace-nowrap">
                      <span>開く</span>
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
  // U28：ダーク開発コンソール型（DarkConsole：VS Code / GitHub Dark 常設2ペイン）
  // ------------------------------------------------------------------
  if (uiId === 'u28') {
    const activeItem =
      selectedItem ?? items.find(i => i.id === darkActiveId) ?? items[0];

    const effectiveChoice =
      activeItem && activeItem.options.includes(chosenOption)
        ? chosenOption
        : activeItem?.currentOption ?? '';

    return (
      <div className="font-ui-modern animate-stage-enter min-h-screen bg-[#0d1117] text-[#e6edf3] pb-20">
        <header data-ui-role="nav-container" className="sticky top-0 z-30 border-b border-[#30363d] bg-[#161b22] px-6 py-3">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Terminal className="h-5 w-5 text-[#58a6ff]" aria-hidden="true" />
              <span className="font-ui-mono text-base font-bold text-[#f0f6fc] whitespace-nowrap">
                DarkConsole
              </span>
              <span className="text-sm text-[#8b949e] whitespace-nowrap">
                ダークモード常設2ペイン IDE ワークスペース
              </span>
            </div>

            <nav aria-label="ダーク領域タブ" className="flex flex-wrap gap-1.5">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[#58a6ff] bg-[#1f6feb] text-white'
                        : 'border-[#30363d] bg-[#0d1117] text-[#c9d1d9] hover:border-[#8b949e] hover:text-white'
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

        <main className="mx-auto max-w-6xl px-6 py-4 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold text-[#f0f6fc]">{areaDef.heading}</h1>
              <p className="text-sm text-[#8b949e]">{areaDef.subtitle}</p>
            </div>
            <span className="font-ui-mono text-sm text-[#8b949e] tabular-nums whitespace-nowrap">
              {areaDef.label} / {items.length} entries
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
            <section
              aria-label="ダーク項目一覧"
              data-ui-role="list-container"
              className="lg:col-span-6 overflow-hidden rounded-lg border border-[#30363d] bg-[#161b22] divide-y divide-[#21262d]"
            >
              {items.map((item, idx) => {
                const isCurrent = activeItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-ui-role="work-item"
                    data-ui-key={item.id}
                    onClick={() => {
                      setDarkActiveId(item.id);
                      setChosenOption(item.currentOption);
                      onOpenItem(item);
                    }}
                    className={`ui-control flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer ${
                      isCurrent
                        ? 'bg-[#1f2937] border-l-4 border-l-[#58a6ff]'
                        : 'hover:bg-[#1c2128]'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-ui-mono text-sm text-[#8b949e] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-base font-bold text-[#f0f6fc] truncate">
                          {item.title}
                        </span>
                      </div>
                      <div className="text-sm text-[#8b949e]">
                        {item.contextLabel} · {item.statusLabel} · 現在：{item.currentOption}
                      </div>
                    </div>
                    <span className="font-ui-mono text-sm font-semibold text-[#79c0ff] tabular-nums whitespace-nowrap shrink-0">
                      {item.dateLabel}
                    </span>
                  </button>
                );
              })}
            </section>

            <section
              aria-label="ダーク詳細インスペクタ"
              className="lg:col-span-6 rounded-lg border border-[#30363d] bg-[#161b22] p-5 space-y-4"
            >
              {activeItem ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363d] pb-3">
                    <span className="rounded bg-[#1f6feb]/25 border border-[#58a6ff]/40 px-2.5 py-0.5 text-sm font-semibold text-[#79c0ff] whitespace-nowrap">
                      {activeItem.statusLabel}
                    </span>
                    <span className="font-ui-mono text-sm font-semibold text-[#c9d1d9] tabular-nums whitespace-nowrap">
                      {metricUnitLabel(activeItem.domain)}：{activeItem.dateLabel}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-sm text-[#8b949e]">{activeItem.contextLabel}</div>
                    <h2 className="text-xl font-bold text-[#f0f6fc]">{activeItem.title}</h2>
                    <p className="pt-1 text-sm leading-relaxed text-[#c9d1d9]">
                      {activeItem.description}
                    </p>
                  </div>

                  <div className="border-t border-[#30363d] pt-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-bold text-[#f0f6fc]">{activeItem.settingLabel}</span>
                      <span className="text-[#8b949e]">現在：{activeItem.currentOption}</span>
                    </div>

                    <div className="space-y-2" role="radiogroup" aria-label={activeItem.settingLabel}>
                      {activeItem.options.map((opt, idx) => {
                        const active = effectiveChoice === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              setChosenOption(opt);
                              if (!selectedItem || selectedItem.id !== activeItem.id) {
                                onOpenItem(activeItem);
                              }
                            }}
                            className={`ui-control flex w-full items-center justify-between rounded-md border px-3.5 py-2 text-left text-sm font-semibold cursor-pointer ${
                              active
                                ? 'border-[#58a6ff] bg-[#1f6feb]/25 text-[#f0f6fc]'
                                : 'border-[#30363d] bg-[#0d1117] text-[#c9d1d9] hover:border-[#8b949e]'
                            }`}
                          >
                            <span>{opt}</span>
                            <span className="font-ui-mono text-sm text-[#8b949e] tabular-nums">
                              [{idx + 1}]
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {errorFeedback && (
                      <div className="flex items-center gap-2 rounded-md border border-rose-500/60 bg-rose-950/60 px-3 py-2 text-sm font-semibold text-rose-200">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{errorFeedback}</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onSubmitOption(activeItem, effectiveChoice)}
                      className="ui-control w-full rounded-md bg-[#238636] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#2ea043] cursor-pointer"
                    >
                      変更をコミットして保存
                    </button>
                  </div>
                </>
              ) : null}
            </section>
          </div>
        </main>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U29：ニューモーフィズム型（SoftTactile：無枠・凹凸ソフトシャドウ浮き彫り）
  // ------------------------------------------------------------------
  if (uiId === 'u29') {
    const raised = 'bg-[#e8edf3] shadow-[6px_6px_12px_#c5cdd8,-6px_-6px_12px_#ffffff]';
    const pressed = 'bg-[#e3e9f0] shadow-[inset_4px_4px_8px_#c5cdd8,inset_-4px_-4px_8px_#ffffff]';

    return (
      <div className="font-ui-rounded animate-stage-enter min-h-screen bg-[#e8edf3] text-slate-800 pb-20">
        <header data-ui-role="nav-container" className="sticky top-0 z-30 bg-[#e8edf3] px-6 py-3.5">
          <div className={`mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-3 ${raised}`}>
            <div className="flex items-center gap-3">
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl text-[#1d4ed8] ${pressed}`}>
                <Sliders className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <span className="text-lg font-bold text-slate-900 whitespace-nowrap">
                  SoftTactile
                </span>
                <span className="ml-2.5 text-sm text-slate-600 whitespace-nowrap">
                  ニューモーフィズム・ソフト浮き彫り型
                </span>
              </div>
            </div>

            <nav aria-label="ソフト触覚メニュー" className="flex flex-wrap gap-2">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? `${pressed} text-[#1d4ed8]`
                        : `${raised} text-slate-700 hover:text-slate-950`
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

        <main className="mx-auto max-w-6xl px-6 py-4 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
            <div>
              <h1 className="text-xl font-bold text-slate-900">{areaDef.heading}</h1>
              <p className="text-sm text-slate-600">{areaDef.subtitle}</p>
            </div>
            <span className={`rounded-xl px-3.5 py-1 font-ui-mono text-sm font-semibold text-slate-700 tabular-nums whitespace-nowrap ${pressed}`}>
              全 {items.length} 件
            </span>
          </div>

          {selectedItem ? (
            <div className={`animate-panel-reveal mx-auto max-w-3xl rounded-3xl p-6 space-y-5 ${raised}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className={`rounded-xl px-3 py-1 font-semibold text-[#1d4ed8] whitespace-nowrap ${pressed}`}>
                    {selectedItem.statusLabel}
                  </span>
                  <span className="font-ui-mono font-semibold text-slate-600 tabular-nums whitespace-nowrap">
                    {metricUnitLabel(selectedItem.domain)}：{selectedItem.dateLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onBackToList}
                  className={`ui-control inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-slate-950 whitespace-nowrap cursor-pointer ${raised}`}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>一覧へ戻る</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-sm text-slate-600">{selectedItem.contextLabel}</div>
                <h2 className="text-2xl font-bold text-slate-900">{selectedItem.title}</h2>
                <p className="text-base leading-relaxed text-slate-700">{selectedItem.description}</p>
              </div>

              {selectedItem.isArchived ? (
                <div className={`rounded-2xl p-4 text-sm font-semibold text-slate-700 ${pressed}`}>
                  終了済み記録のため編集できません．
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-900">{selectedItem.settingLabel}</span>
                    <span className="text-slate-600">現在：{selectedItem.currentOption}</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label={selectedItem.settingLabel}>
                    {selectedItem.options.map(opt => {
                      const active = chosenOption === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setChosenOption(opt)}
                          className={`ui-control flex items-center gap-2.5 rounded-2xl px-4 py-3 text-left text-sm font-semibold cursor-pointer ${
                            active
                              ? `${pressed} text-[#1d4ed8]`
                              : `${raised} text-slate-800 hover:text-[#1d4ed8]`
                          }`}
                        >
                          <span
                            className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                              active ? 'bg-[#1d4ed8]' : 'bg-slate-400/60'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {errorFeedback && (
                    <div className="flex items-center gap-2 rounded-2xl bg-rose-100 px-4 py-2.5 text-sm font-semibold text-rose-900">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errorFeedback}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onSubmitOption(selectedItem, chosenOption)}
                    className="ui-control w-full rounded-2xl bg-[#1d4ed8] px-5 py-3 text-base font-bold text-white shadow-[5px_5px_10px_#b8c2d0,-4px_-4px_10px_#ffffff] hover:bg-[#1e40af] cursor-pointer"
                  >
                    この設定を保存する
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div data-ui-role="list-container" className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {items.map(item => (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  onClick={() => onOpenItem(item)}
                  className={`ui-control flex flex-col justify-between gap-3 rounded-2xl p-5 text-left cursor-pointer ${raised}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className={`rounded-lg px-2.5 py-0.5 font-semibold text-[#1d4ed8] whitespace-nowrap ${pressed}`}>
                        {item.statusLabel}
                      </span>
                      <span className="font-ui-mono font-semibold text-slate-600 tabular-nums whitespace-nowrap">
                        {item.dateLabel}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                    <p className="text-sm text-slate-600">{item.contextLabel}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-1">
                    <span className="text-slate-600">現在：{item.currentOption}</span>
                    <span className="font-semibold text-[#1d4ed8] whitespace-nowrap">設定を開く</span>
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
  // U30：右スライドドロワー型（DrawerPeek：中央揃え5タブ・1行コンパクト・スクロール0）
  // ------------------------------------------------------------------
  if (uiId === 'u30') {
    return (
      <div className="font-ui-modern animate-stage-enter min-h-screen bg-[#f4f7f8] text-slate-900 pb-4">
        <header data-ui-role="nav-container" className="sticky top-0 z-30 border-b border-slate-200 bg-[#0f4c5c] text-white px-5 py-2">
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-2 justify-self-start">
              <PanelRight className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />
              <span className="text-base font-bold whitespace-nowrap">DrawerPeek</span>
            </div>

            <nav aria-label="ドロワー領域メニュー" className="flex flex-wrap items-center justify-center gap-1.5 justify-self-center">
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
                        ? 'bg-white text-[#0f4c5c] font-bold'
                        : 'text-slate-100 hover:bg-white/15'
                    }`}
                  >
                    {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                    <span>{area.label}</span>
                  </button>
                );
              })}
            </nav>

            <span className="hidden lg:inline-block justify-self-end text-sm text-slate-200 whitespace-nowrap">
              右スライド詳細パネル
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-6 py-3 space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="text-lg font-bold text-slate-950">{areaDef.heading}</h1>
              <span className="text-sm text-slate-600">
                行を選ぶと右から詳細パネルが開きます（暗い背景をクリックすると閉じます）
              </span>
            </div>
            <span className="text-sm font-semibold text-slate-600 tabular-nums whitespace-nowrap">
              全 {items.length} 件
            </span>
          </div>

          <div data-ui-role="list-container" className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
            {items.map((item, idx) => {
              const active = selectedItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  onClick={() => onOpenItem(item)}
                  className={`ui-control flex w-full items-center justify-between gap-3 px-4 py-2 text-left cursor-pointer ${
                    active
                      ? 'bg-[#e6f2f5] border-l-4 border-l-[#0f4c5c]'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-sm font-medium text-slate-400 tabular-nums whitespace-nowrap">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[15px] font-bold text-slate-950 whitespace-nowrap">
                      {item.title}
                    </span>
                    <span className="text-sm text-slate-600 truncate">
                      {item.contextLabel} ・ 現在：{item.currentOption}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-sm">
                    <span className="rounded bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700 whitespace-nowrap">
                      {item.statusLabel}
                    </span>
                    <span className="font-semibold text-[#0f4c5c] tabular-nums whitespace-nowrap">
                      {item.dateLabel}
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        </main>

        {selectedItem && (
          <>
            <div
              aria-hidden="true"
              onClick={onBackToList}
              className="animate-backdrop-fade fixed inset-0 top-[46px] z-30 bg-slate-950/30 cursor-pointer"
            />
            <aside
              aria-label={`${selectedItem.title} の詳細設定`}
              className="animate-drawer-in fixed top-[46px] right-0 bottom-0 z-40 w-full max-w-[420px] border-l border-slate-300 bg-white shadow-2xl overflow-y-auto pb-10"
            >
              <div className="flex items-center justify-between border-b border-slate-200 bg-[#f8fafb] px-5 py-3.5">
                <span className="text-sm font-bold text-[#0f4c5c] whitespace-nowrap">
                  詳細パネル
                </span>
                <button
                  type="button"
                  aria-label="詳細パネルを閉じる"
                  onClick={onBackToList}
                  className="ui-control rounded-md border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="rounded bg-[#e6f2f5] px-2.5 py-0.5 font-semibold text-[#0f4c5c] whitespace-nowrap">
                    {selectedItem.statusLabel}
                  </span>
                  <span className="font-ui-mono font-semibold text-slate-600 tabular-nums whitespace-nowrap">
                    {metricUnitLabel(selectedItem.domain)}：{selectedItem.dateLabel}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-950">{selectedItem.title}</h2>
                <div className="text-sm text-slate-600">{selectedItem.contextLabel}</div>
                <p className="pt-1 text-sm leading-relaxed text-slate-700">
                  {selectedItem.description}
                </p>
              </div>

              {selectedItem.isArchived ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
                  終了済み記録のため変更できません．
                </div>
              ) : (
                <div className="border-t border-slate-200 pt-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-900">{selectedItem.settingLabel}</span>
                    <span className="text-slate-600">現在：{selectedItem.currentOption}</span>
                  </div>

                  <div className="space-y-2" role="radiogroup" aria-label={selectedItem.settingLabel}>
                    {selectedItem.options.map(opt => {
                      const active = chosenOption === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setChosenOption(opt)}
                          className={`ui-control flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm font-semibold cursor-pointer ${
                            active
                              ? 'border-2 border-[#0f4c5c] bg-[#e6f2f5] text-[#0f4c5c]'
                              : 'border-slate-300 bg-white text-slate-800 hover:border-[#0f4c5c]'
                          }`}
                        >
                          <span>{opt}</span>
                          {active && <span className="text-sm font-bold">選択中</span>}
                        </button>
                      );
                    })}
                  </div>

                  {errorFeedback && (
                    <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-900">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errorFeedback}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onSubmitOption(selectedItem, chosenOption)}
                    className="ui-control w-full rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0b3b47] cursor-pointer"
                  >
                    設定を保存する
                  </button>
                </div>
              )}
            </div>
          </aside>
          </>
        )}
      </div>
    );
  }

  // ------------------------------------------------------------------
  // U31：指標主役タイル型（MetricBoard：得点・時限・締切を特大表示する情報階層反転UI）
  // ------------------------------------------------------------------
  return (
    <div className="font-ui-modern animate-stage-enter min-h-screen bg-[#f5f7fb] text-slate-900 pb-20">
      <header data-ui-role="nav-container" className="sticky top-0 z-30 border-b border-slate-200 bg-white px-6 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1d4ed8] text-white">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <span className="text-lg font-bold text-slate-950 whitespace-nowrap">
                MetricBoard
              </span>
              <span className="ml-2.5 text-sm text-slate-600 whitespace-nowrap">
                指標・日時ヒーロー優先ダッシュボード型
              </span>
            </div>
          </div>

          <nav aria-label="メトリクス領域ナビ" className="flex flex-wrap gap-1.5">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  data-ui-role="nav-item"
                  data-ui-key={area.id}
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1d4ed8] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#1d4ed8]'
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

      <main className="mx-auto max-w-6xl px-6 py-4 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-950">{areaDef.heading}</h1>
            <p className="text-sm text-slate-600">
              各タイルの左端に「{metricUnitLabel(activeDomain)}」を大きく配置し，数値・曜日比較を直感化しています
            </p>
          </div>
          <span className="font-ui-mono text-sm font-semibold text-slate-600 tabular-nums whitespace-nowrap">
            {items.length} TILES
          </span>
        </div>

        {selectedItem ? (
          <div className="animate-panel-reveal rounded-2xl border border-blue-200 bg-white p-6 space-y-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-[#eff6ff] border border-blue-200 px-4 py-2 text-center">
                  <div className="text-sm font-semibold text-[#1d4ed8]">
                    {metricUnitLabel(selectedItem.domain)}
                  </div>
                  <div className="font-ui-mono text-2xl font-bold text-slate-950 tabular-nums whitespace-nowrap">
                    {selectedItem.dateLabel}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-slate-600">
                    {selectedItem.contextLabel} ／ {selectedItem.statusLabel}
                  </div>
                  <h2 className="text-xl font-bold text-slate-950">{selectedItem.title}</h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onBackToList}
                className="ui-control inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>タイル一覧へ戻る</span>
              </button>
            </div>

            <p className="text-base leading-relaxed text-slate-700">{selectedItem.description}</p>

            {selectedItem.isArchived ? (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-700">
                <Archive className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>終了済み記録のため変更できません．</span>
              </div>
            ) : (
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-950">{selectedItem.settingLabel}</span>
                  <span className="text-slate-600">現在設定：{selectedItem.currentOption}</span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label={selectedItem.settingLabel}>
                  {selectedItem.options.map(opt => {
                    const active = chosenOption === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setChosenOption(opt)}
                        className={`ui-control rounded-xl border px-4 py-3 text-left text-sm font-semibold cursor-pointer ${
                          active
                            ? 'border-2 border-[#1d4ed8] bg-[#eff6ff] text-[#1e3a8a]'
                            : 'border-slate-300 bg-white text-slate-800 hover:border-[#1d4ed8]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {errorFeedback && (
                  <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-900">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorFeedback}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onSubmitOption(selectedItem, chosenOption)}
                  className="ui-control rounded-xl bg-[#1d4ed8] px-6 py-2.5 text-base font-bold text-white hover:bg-[#1e40af] cursor-pointer"
                >
                  設定を確定する
                </button>
              </div>
            )}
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
                className="ui-control flex items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white text-left hover:border-[#1d4ed8] shadow-xs cursor-pointer"
              >
                <div className="flex w-36 shrink-0 flex-col items-center justify-center border-r border-slate-200 bg-[#eff6ff] px-3 py-4 text-center">
                  <span className="text-sm font-semibold text-[#1d4ed8] whitespace-nowrap">
                    {metricUnitLabel(item.domain)}
                  </span>
                  <span className="mt-0.5 font-ui-mono text-xl font-bold text-slate-950 tabular-nums whitespace-nowrap">
                    {item.dateLabel}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4 min-w-0">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-slate-600 truncate">{item.contextLabel}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 whitespace-nowrap">
                        {item.statusLabel}
                      </span>
                    </div>
                    <h2 className="mt-1 text-base font-bold text-slate-950 truncate">{item.title}</h2>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-sm">
                    <span className="text-slate-600">現在：{item.currentOption}</span>
                    <span className="font-semibold text-[#1d4ed8] whitespace-nowrap">開く</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
