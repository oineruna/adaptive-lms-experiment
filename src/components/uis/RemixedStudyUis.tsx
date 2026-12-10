import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Layers,
  ListChecks,
  Sliders,
  SlidersHorizontal
} from 'lucide-react';
import { DOMAIN_AREAS } from '../../data/uiCatalog';
import { domainIcon } from './CoreNavUis';
import type { AdaptiveUiViewProps } from './types';

export const RemixedStudyUis: React.FC<AdaptiveUiViewProps> = ({
  uiId,
  activeDomain,
  items,
  mission,
  selectedItem,
  errorFeedback,
  onSelectDomain,
  onOpenItem,
  onBackToList,
  onSubmitOption
}) => {
  const areaDef = DOMAIN_AREAS.find(a => a.id === activeDomain) ?? DOMAIN_AREAS[0];
  const [chosenOption, setChosenOption] = useState<string>(selectedItem?.currentOption ?? '');

  // U32 (StepFlow): 3段階ステップ
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);

  // U34 (FoldList): 行内展開アコーディオン
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [inlineChoices, setInlineChoices] = useState<Record<string, string>>({});

  useEffect(() => {
    if (selectedItem) {
      setChosenOption(selectedItem.currentOption);
    }
  }, [selectedItem?.id, selectedItem?.currentOption]);

  useEffect(() => {
    if (uiId === 'u32' && !selectedItem) {
      setWizardStep(1);
    }
  }, [uiId, mission.id]);

  useEffect(() => {
    setExpandedRowId(null);
    const initial: Record<string, string> = {};
    items.forEach(item => {
      initial[item.id] = item.currentOption;
    });
    setInlineChoices(initial);
  }, [uiId, activeDomain, mission.id]);

  // ------------------------------------------------------------------
  // U32：StepFlow（U20 3段階ステップ × U01 グリーン系［一覧・詳細両方］× U13 丸いピルタブ＆丸ピル操作）
  // ------------------------------------------------------------------
  if (uiId === 'u32') {
    const activeStep = selectedItem ? 3 : wizardStep;

    return (
      <div className="font-ui-rounded animate-stage-enter min-h-screen bg-[#f4faf6] text-zinc-900 pb-4">
        <header className="sticky top-0 z-30 border-b-2 border-[#137333] bg-white px-6 py-2">
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-2 justify-self-start">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#137333] text-white">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-semibold text-[#0f5132] whitespace-nowrap">StepFlow</span>
            </div>

            {/* U13 画像3と同形の丸いピルタブ（U01 グリーン系配色） */}
            <nav aria-label="ステップ進捗" className="flex flex-wrap items-center justify-center gap-2 justify-self-center text-sm tabular-nums">
              {[
                { step: 1, label: '1. 領域を選ぶ' },
                { step: 2, label: '2. 項目を選ぶ' },
                { step: 3, label: '3. 詳細設定' }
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
                    className={`ui-control rounded-full px-4 py-1.5 font-semibold whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      current
                        ? 'bg-[#137333] text-white'
                        : done
                          ? 'bg-[#e6f4ea] text-[#0f5132] border border-[#a8dab5] hover:bg-[#d2ebd9]'
                          : 'bg-[#eef6f0] text-zinc-600'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </nav>

            <span className="hidden lg:inline-block justify-self-end" aria-hidden="true" />
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-6 py-4">
          {selectedItem ? (
            /* Step 3 詳細画面：U01 グリーン系 ＋ U13 画像2の丸いピル選択肢＆丸ピル保存 */
            <div className="animate-panel-reveal mx-auto max-w-4xl rounded-2xl border border-[#b7dfc2] bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dfeee3] pb-3">
                <div className="flex items-center gap-3 text-sm">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#137333] whitespace-nowrap">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#137333]" />
                    {selectedItem.statusLabel}
                  </span>
                  <span className="font-medium text-zinc-700">{selectedItem.contextLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onBackToList();
                    setWizardStep(2);
                  }}
                  className="ui-control inline-flex items-center gap-1 rounded-full border border-[#b7dfc2] bg-white px-4 py-1.5 text-sm font-semibold text-[#137333] hover:bg-[#e6f4ea] whitespace-nowrap cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>一覧へ戻る</span>
                </button>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-zinc-950">{selectedItem.title}</h2>
                <div className="flex flex-wrap gap-4 text-sm text-zinc-600 tabular-nums">
                  <span>日時・指標：{selectedItem.dateLabel}</span>
                  <span>現在の設定：<strong className="font-semibold text-zinc-900">{selectedItem.currentOption}</strong></span>
                </div>
              </div>

              <p className="border-t border-[#dfeee3] pt-4 text-base leading-relaxed text-zinc-800">
                {selectedItem.description}
              </p>

              <div className="border-t border-[#dfeee3] pt-4 space-y-3">
                <div className="text-sm font-semibold text-zinc-900">{selectedItem.settingLabel}</div>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={selectedItem.settingLabel}>
                  {selectedItem.options.map(opt => {
                    const active = chosenOption === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setChosenOption(opt)}
                        className={`ui-control rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-2 border-[#137333] bg-[#e6f4ea] text-[#0f5132] font-semibold'
                            : 'border-zinc-300 bg-white text-zinc-800 hover:border-[#137333] hover:bg-[#f4faf6]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {errorFeedback && (
                  <div className="flex items-center gap-2 rounded-full border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-900">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorFeedback}</span>
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onSubmitOption(selectedItem, chosenOption)}
                    className="ui-control rounded-full bg-[#137333] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0f5b28] cursor-pointer"
                  >
                    設定を保存する
                  </button>
                </div>
              </div>
            </div>
          ) : wizardStep === 1 ? (
            <section className="animate-panel-reveal space-y-4">
              <h1 className="text-xl font-semibold text-zinc-950">領域を選択</h1>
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
                    className="ui-control flex items-center justify-between gap-4 rounded-2xl border border-[#b7dfc2] bg-white px-6 py-5 text-left hover:border-[#137333] hover:bg-[#f1f8f3] cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6f4ea] text-[#137333]">
                        {domainIcon(area.id, 'h-5 w-5')}
                      </span>
                      <span className="text-base font-semibold text-zinc-950">{area.label}</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-[#137333] shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section className="animate-panel-reveal space-y-3">
              <div className="flex items-center justify-between gap-3 border-b border-[#cfe3d4] pb-3">
                <h1 className="text-lg font-semibold text-zinc-950">{areaDef.label}</h1>
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="ui-control inline-flex items-center gap-1 rounded-full border border-[#b7dfc2] bg-white px-4 py-1.5 text-sm font-semibold text-[#137333] hover:bg-[#e6f4ea] whitespace-nowrap cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>領域選択へ戻る</span>
                </button>
              </div>
              <div data-ui-role="list-container" className="space-y-2">
                {items.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    data-ui-role="work-item"
                    data-ui-key={item.id}
                    onClick={() => onOpenItem(item)}
                    className="ui-control flex w-full items-center justify-between gap-4 rounded-2xl border border-[#cfe3d4] bg-white px-4 py-2.5 text-left hover:border-[#137333] hover:bg-[#f1f8f3]/70 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#137333] whitespace-nowrap shrink-0">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#137333]" />
                        {item.statusLabel}
                      </span>
                      <span className="text-[15px] font-semibold text-zinc-950 whitespace-nowrap">
                        {item.title}
                      </span>
                      <span className="text-sm text-zinc-600 truncate">
                        {item.contextLabel} ・ 現在：{item.currentOption}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0f5132] whitespace-nowrap tabular-nums shrink-0">
                      <span>{item.dateLabel}</span>
                      <ChevronRight className="h-4 w-4 text-[#137333]" aria-hidden="true" />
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
  // U33：MonoPad（U29 ニューモーフィズム無枠凹凸 × U03 画像1 縦ラジオ詳細設定シート）
  // ------------------------------------------------------------------
  if (uiId === 'u33') {
    const raised = 'bg-[#e8edf3] shadow-[5px_5px_10px_#c5cdd8,-5px_-5px_10px_#ffffff]';
    const pressed = 'bg-[#e3e9f0] shadow-[inset_4px_4px_8px_#c5cdd8,inset_-4px_-4px_8px_#ffffff]';

    return (
      <div className="font-ui-rounded animate-stage-enter min-h-screen bg-[#e8edf3] text-slate-800 pb-4">
        <header data-ui-role="nav-container" className="sticky top-0 z-30 bg-[#e8edf3] px-6 pt-2.5 pb-1.5">
          <div className={`mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 rounded-2xl px-4 py-2 lg:grid-cols-[1fr_auto_1fr] ${raised}`}>
            <div className="flex items-center gap-2.5 justify-self-start">
              <span className={`flex h-8 w-8 items-center justify-center rounded-xl text-[#1a73e8] ${pressed}`}>
                <Sliders className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-semibold text-slate-900 whitespace-nowrap">MonoPad</span>
            </div>

            <nav aria-label="ソフト触覚メニュー" className="flex flex-wrap items-center justify-center gap-2 justify-self-center">
              {DOMAIN_AREAS.map(area => {
                const active = area.id === activeDomain;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-ui-role="nav-item"
                    data-ui-key={area.id}
                    onClick={() => onSelectDomain(area.id)}
                    className={`ui-control inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                      active
                        ? `${pressed} text-[#1a73e8] font-semibold`
                        : `${raised} text-slate-700 hover:text-slate-950`
                    }`}
                  >
                    {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                    <span>{area.label}</span>
                  </button>
                );
              })}
            </nav>

            <span className="hidden lg:inline-block justify-self-end" aria-hidden="true" />
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-6 py-4 space-y-4">
          {!selectedItem && (
            <h1 className="px-1 text-xl font-semibold text-slate-900">{areaDef.label}</h1>
          )}

          {selectedItem ? (
            /* U03 画像1 の縦ラジオ詳細設定シートをニューモーフィズム凹凸カード上に構成 */
            <div className={`animate-panel-reveal mx-auto max-w-3xl overflow-hidden rounded-3xl ${raised}`}>
              <div className="flex items-center justify-between gap-3 border-b border-slate-300/60 px-6 py-3.5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-700">
                  <span className="h-3.5 w-3.5 rounded-[4px] bg-[#1a73e8]" aria-hidden="true" />
                  <span>詳細設定</span>
                </div>
                <button
                  type="button"
                  onClick={onBackToList}
                  className={`ui-control inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-sm font-semibold text-slate-700 hover:text-slate-950 whitespace-nowrap cursor-pointer ${raised}`}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>一覧へ戻る</span>
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-[20px_1fr] items-start gap-x-4">
                  <span className="mt-2 h-4 w-4 rounded-[4px] bg-[#1a73e8]" aria-hidden="true" />
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-900">{selectedItem.title}</h2>
                    <div className="mt-0.5 text-sm text-slate-600 tabular-nums">{selectedItem.dateLabel}</div>
                  </div>
                </div>

                <div className="grid grid-cols-[20px_1fr] items-center gap-x-4 text-sm text-slate-700">
                  <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>
                    状態：{selectedItem.statusLabel} ／ 区分：{selectedItem.contextLabel} ／ 現在設定：{selectedItem.currentOption}
                  </span>
                </div>

                <div className="grid grid-cols-[20px_1fr] items-start gap-x-4 text-sm text-slate-700">
                  <FileText className="mt-0.5 h-4 w-4 text-slate-500" aria-hidden="true" />
                  <p className="leading-relaxed">{selectedItem.description}</p>
                </div>

                <div className="grid grid-cols-[20px_1fr] items-start gap-x-4 border-t border-slate-300/60 pt-4">
                  <SlidersHorizontal className="mt-1 h-4 w-4 text-[#1a73e8]" aria-hidden="true" />
                  <div className="space-y-2.5">
                    <div className="text-sm font-semibold text-slate-900">{selectedItem.settingLabel}</div>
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
                            className={`ui-control flex w-full items-center gap-3 rounded-xl px-4 py-2 text-left text-sm cursor-pointer ${
                              active
                                ? 'bg-[#dce7f7] text-[#174ea6] font-semibold shadow-[inset_3px_3px_6px_#b9c7da,inset_-3px_-3px_6px_#ffffff]'
                                : 'bg-[#e8edf3] text-slate-800 hover:bg-[#e1e8f2]'
                            }`}
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                                active ? 'border-[#1a73e8]' : 'border-slate-500'
                              }`}
                            >
                              {active && <span className="h-2 w-2 rounded-full bg-[#1a73e8]" />}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {errorFeedback && (
                  <div className="flex items-center gap-2 rounded-2xl bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-900">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorFeedback}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 border-t border-slate-300/60 pt-4">
                  <button
                    type="button"
                    onClick={onBackToList}
                    className={`ui-control rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-950 cursor-pointer ${raised}`}
                  >
                    キャンセル
                  </button>
                  <button
                    type="button"
                    onClick={() => onSubmitOption(selectedItem, chosenOption)}
                    className="ui-control rounded-xl bg-[#1a73e8] px-5 py-2 text-sm font-semibold text-white shadow-[4px_4px_9px_#b8c2d0,-3px_-3px_8px_#ffffff] hover:bg-[#1765cc] cursor-pointer"
                  >
                    設定を保存する
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div data-ui-role="list-container" className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {items.map(item => (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  onClick={() => onOpenItem(item)}
                  className={`ui-control flex flex-col justify-between gap-3 rounded-2xl px-4 py-3.5 text-left cursor-pointer ${raised}`}
                >
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#1a73e8] whitespace-nowrap shrink-0">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#1a73e8]" />
                        {item.statusLabel}
                      </span>
                      <h2 className="text-[15px] font-semibold text-slate-900 truncate">{item.title}</h2>
                    </div>
                    <span className="font-ui-mono font-medium text-slate-600 tabular-nums whitespace-nowrap shrink-0">
                      {item.dateLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 truncate">{item.contextLabel} ・ 現在：{item.currentOption}</span>
                    <span className="font-medium text-[#1a73e8] whitespace-nowrap shrink-0">設定を開く</span>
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
  // U34：FoldList（U19 行内展開右側保存 × U11 オレンジ系配色・スクロール0）
  // ------------------------------------------------------------------
  return (
    <div className="font-ui-modern animate-stage-enter min-h-screen bg-[#fdf8f3] text-stone-900 pb-3">
      <header data-ui-role="nav-container" className="sticky top-0 z-30 border-b-2 border-[#b45309] bg-[#131921] px-6 py-2 text-white">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center gap-2 justify-self-start">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#d97706] text-white">
              <ListChecks className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-semibold tracking-tight whitespace-nowrap">FoldList</span>
          </div>

          <nav aria-label="オレンジ領域タブ" className="flex flex-wrap items-center justify-center gap-2 justify-self-center">
            {DOMAIN_AREAS.map(area => {
              const active = area.id === activeDomain;
              return (
                <button
                  key={area.id}
                  type="button"
                  data-ui-role="nav-item"
                  data-ui-key={area.id}
                  onClick={() => onSelectDomain(area.id)}
                  className={`ui-control inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#d97706] text-white font-semibold'
                      : 'text-stone-200 hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {domainIcon(area.id, 'h-4 w-4 shrink-0')}
                  <span>{area.label}</span>
                </button>
              );
            })}
          </nav>

          <span className="hidden lg:inline-block justify-self-end" aria-hidden="true" />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-3 space-y-3">
        <h1 className="text-lg font-semibold text-stone-950">{areaDef.label}</h1>

        <div data-ui-role="list-container" className="overflow-hidden rounded-xl border border-amber-200 bg-white divide-y divide-amber-100">
          {items.map((item) => {
            const isOpen = expandedRowId === item.id;
            const picked = inlineChoices[item.id] ?? item.currentOption;

            return (
              <div
                key={item.id}
                data-ui-role="work-item"
                data-ui-key={item.id}
                className={isOpen ? 'bg-[#fffaf2]' : 'bg-white'}
              >
                <button
                  type="button"
                  onClick={() => {
                    const next = isOpen ? null : item.id;
                    setExpandedRowId(next);
                    if (next) onOpenItem(item);
                    else onBackToList();
                  }}
                  className={`ui-control flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left cursor-pointer ${
                    isOpen ? 'border-l-4 border-l-[#b45309] bg-amber-50/70' : 'hover:bg-[#fdf8f3]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-[#b45309] shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-stone-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#92400e] whitespace-nowrap shrink-0">
                      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#b45309]" />
                      {item.statusLabel}
                    </span>
                    <span className="text-[15px] font-semibold text-stone-950 whitespace-nowrap">
                      {item.title}
                    </span>
                    <span className="text-sm text-stone-600 truncate">
                      {item.contextLabel} ・ 現在：{item.currentOption}
                    </span>
                  </div>
                  <span className="font-ui-mono text-sm font-medium text-stone-700 tabular-nums whitespace-nowrap shrink-0">
                    {item.dateLabel}
                  </span>
                </button>

                {isOpen && (
                  <div className="animate-panel-reveal border-t border-amber-200 bg-[#fffaf2] px-6 py-3">
                    {/* 選択肢＋保存ボタンを右側へ横配置して展開時スクロール 0px を実現 */}
                    <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_auto]">
                      <div className="space-y-2 min-w-0">
                        <p className="text-sm text-stone-700 leading-relaxed">{item.description}</p>
                        <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={item.settingLabel}>
                          {item.options.map(opt => {
                            const active = picked === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => setInlineChoices(prev => ({ ...prev, [item.id]: opt }))}
                                className={`ui-control rounded-md border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                                  active
                                    ? 'border-2 border-[#b45309] bg-[#b45309] text-white font-semibold'
                                    : 'border-amber-300 bg-white text-stone-800 hover:border-[#b45309] hover:bg-amber-50'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 md:border-l md:border-amber-200 md:pl-4">
                        <button
                          type="button"
                          onClick={() => onSubmitOption(item, picked)}
                          className="ui-control rounded-md bg-[#c2410c] px-5 py-2 text-sm font-semibold text-white hover:bg-[#9a3412] whitespace-nowrap cursor-pointer"
                        >
                          設定を保存する
                        </button>
                      </div>
                    </div>

                    {errorFeedback && (
                      <div className="mt-2 flex items-center gap-2 rounded-md border border-rose-300 bg-rose-50 px-3 py-1.5 text-sm font-semibold text-rose-900">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{errorFeedback}</span>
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
