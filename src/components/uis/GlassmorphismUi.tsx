import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Archive,
  ChevronLeft,
  Layers,
  X
} from 'lucide-react';
import { DOMAIN_AREAS } from '../../data/uiCatalog';
import { domainIcon } from './CoreNavUis';
import type { AdaptiveUiViewProps } from './types';

export const GlassmorphismUi: React.FC<AdaptiveUiViewProps> = ({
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

  const [chosenOption, setChosenOption] = useState<string>(
    selectedItem?.currentOption ?? ''
  );

  useEffect(() => {
    if (selectedItem) {
      setChosenOption(selectedItem.currentOption);
    }
  }, [selectedItem?.id, selectedItem?.currentOption]);

  const canvasBg = isNeutral
    ? 'bg-[radial-gradient(circle_at_14%_16%,rgba(203,213,225,0.55)_0%,rgba(241,245,249,0.2)_42%,transparent_70%),radial-gradient(circle_at_84%_22%,rgba(226,232,240,0.65)_0%,transparent_48%),radial-gradient(circle_at_68%_84%,rgba(209,213,219,0.5)_0%,transparent_52%),linear-gradient(135deg,#eef0f3_0%,#e5e9ef_52%,#edf0f2_100%)]'
    : 'bg-[radial-gradient(circle_at_12%_18%,rgba(125,211,252,0.42)_0%,rgba(186,230,253,0.12)_42%,transparent_68%),radial-gradient(circle_at_86%_16%,rgba(153,246,228,0.38)_0%,transparent_46%),radial-gradient(circle_at_72%_82%,rgba(147,197,253,0.34)_0%,transparent_52%),linear-gradient(135deg,#e6f0f8_0%,#edf6f5_48%,#e9f0f7_100%)]';

  const navSurface = isNeutral
    ? 'bg-white/62 border-white/85 shadow-[0_10px_30px_rgba(15,23,42,0.06)]'
    : 'bg-white/58 border-white/85 shadow-[0_12px_34px_rgba(14,116,144,0.09)]';

  const activeTabClass = isNeutral
    ? 'bg-zinc-900/90 text-white shadow-[0_4px_14px_rgba(24,24,27,0.18)]'
    : 'bg-sky-900/88 text-white shadow-[0_4px_14px_rgba(12,74,110,0.22)]';

  const idleTabClass = isNeutral
    ? 'text-zinc-700 hover:bg-white/65 hover:text-zinc-950'
    : 'text-slate-700 hover:bg-white/65 hover:text-sky-950';

  const cardSurface = isNeutral
    ? 'bg-white/58 border-white/80 hover:bg-white/76 hover:border-zinc-300/90 shadow-[0_8px_24px_rgba(15,23,42,0.05)]'
    : 'bg-white/56 border-white/85 hover:bg-white/78 hover:border-sky-300/80 shadow-[0_10px_28px_rgba(14,116,144,0.08)]';

  const primaryBtnClass = isNeutral
    ? 'bg-zinc-900/92 text-white hover:bg-zinc-800'
    : 'bg-sky-900/92 text-white hover:bg-sky-800';

  const activeChoiceClass = isNeutral
    ? 'border-2 border-zinc-900 bg-white/90 text-zinc-950 font-semibold'
    : 'border-2 border-sky-800 bg-sky-50/85 text-sky-950 font-semibold';

  const idleChoiceClass =
    'border border-white/85 bg-white/55 text-slate-800 hover:bg-white/80 hover:border-slate-300';

  return (
    <div
      className={`animate-stage-enter relative min-h-full overflow-x-hidden pb-4 text-slate-900 ${canvasBg} ${
        isNeutral ? 'font-lms-standard' : 'font-ui-modern'
      }`}
    >
      {/* 上部フローティング・フロストガラスバー（実験条件の透過ガラスを維持） */}
      <header className="sticky top-0 z-30 px-6 pt-2.5 pb-1.5">
        <div
          data-ui-role="nav-container"
          // avoid-ai-design-ignore: K3
          className={`mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-2 rounded-2xl border px-4 py-2 backdrop-blur-xl lg:grid-cols-[1fr_auto_1fr] ${navSurface}`}
        >
          <div className="flex items-center gap-2 justify-self-start">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-xl border border-white/80 ${
                isNeutral ? 'bg-zinc-900/85 text-white' : 'bg-sky-900/85 text-white'
              }`}
              aria-hidden="true"
            >
              <Layers className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight text-slate-950 whitespace-nowrap">
              GlassView
            </span>
          </div>

          <nav aria-label="フロスト領域ナビゲーション" className="flex flex-wrap items-center justify-center gap-2 justify-self-center">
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
                    active ? `${activeTabClass} font-semibold` : idleTabClass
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

      {/* メイン：1層フロストガラスカード一覧（2列×4行・余白ゆとり・スクロール0） */}
      <main className="mx-auto max-w-[1100px] px-6 py-4 space-y-4">
        <h1 className="px-1 text-xl font-semibold text-slate-950">{areaDef.label}</h1>

        <section
          aria-label="フロストガラス項目一覧"
          data-ui-role="list-container"
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          {items.map(item => {
            const isSelected = selectedItem?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-ui-role="work-item"
                data-ui-key={item.id}
                onClick={() => onOpenItem(item)}
                // avoid-ai-design-ignore: K3
                className={`ui-control group flex flex-col justify-between gap-3 rounded-2xl border px-4 py-4 text-left backdrop-blur-lg cursor-pointer ${cardSurface} ${
                  isSelected
                    ? isNeutral
                      ? 'ring-2 ring-zinc-900/75 bg-white/82'
                      : 'ring-2 ring-sky-800/75 bg-white/82'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 ${
                        item.isArchived
                          ? 'text-slate-600'
                          : isNeutral
                            ? 'text-zinc-700'
                            : 'text-sky-900'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${
                          item.isArchived
                            ? 'bg-slate-400'
                            : isNeutral
                              ? 'bg-zinc-600'
                              : 'bg-sky-700'
                        }`}
                      />
                      {item.statusLabel}
                    </span>
                    <h2 className="text-[15px] font-semibold leading-snug text-slate-950 truncate">
                      {item.title}
                    </h2>
                  </div>
                  <span className="text-sm font-medium text-slate-700 tabular-nums whitespace-nowrap shrink-0">
                    {item.dateLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-slate-700 truncate">{item.contextLabel}</span>
                  <span className="font-medium text-slate-900 whitespace-nowrap shrink-0">
                    現在：{item.currentOption}
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      </main>

      {/* 詳細設定：背後一覧が透けて見えるフロストガラス・オーバーレイシート */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedItem.title} の設定`}
          // avoid-ai-design-ignore: K3
          className="animate-backdrop-fade fixed inset-0 z-40 flex items-center justify-center bg-slate-900/25 px-4 pt-[76px] pb-6 sm:px-8 backdrop-blur-sm overflow-y-auto"
          onClick={e => {
            if (e.target === e.currentTarget) {
              onBackToList();
            }
          }}
        >
          <div
            // avoid-ai-design-ignore: K3
            className="animate-panel-reveal relative my-auto max-h-[calc(100vh-6.25rem)] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/85 bg-white/82 p-6 shadow-[0_24px_60px_rgba(15,23,42,0.16)] backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-900/10 pb-3.5">
              <button
                type="button"
                onClick={onBackToList}
                className="ui-control inline-flex items-center gap-1.5 rounded-xl border border-white/85 bg-white/65 px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-white/90 whitespace-nowrap cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>一覧へ戻る</span>
              </button>
              <button
                type="button"
                aria-label="閉じる"
                onClick={onBackToList}
                className="ui-control rounded-xl border border-white/85 bg-white/65 p-1.5 text-slate-700 hover:bg-white/90 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {selectedItem.isArchived ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Archive className="h-4 w-4 text-slate-600" aria-hidden="true" />
                  <span>受付終了記録（編集不可）</span>
                </div>
                <h2 className="text-xl font-semibold text-slate-950">{selectedItem.title}</h2>
                <p className="text-sm leading-relaxed text-slate-700">
                  {selectedItem.description}
                </p>
                <div className="rounded-xl border border-white/85 bg-white/60 px-4 py-3 text-sm text-slate-800">
                  この項目は終了済みのため変更できません．一覧へ戻って対象項目を選び直してください．
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap ${
                        isNeutral ? 'text-zinc-800' : 'text-sky-900'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${
                          isNeutral ? 'bg-zinc-600' : 'bg-sky-700'
                        }`}
                      />
                      {selectedItem.statusLabel}
                    </span>
                    <span className="font-ui-mono text-slate-600 tabular-nums whitespace-nowrap">
                      {selectedItem.dateLabel}
                    </span>
                    <span className="text-slate-600">{selectedItem.contextLabel}</span>
                  </div>

                  <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                    {selectedItem.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-700">
                    {selectedItem.description}
                  </p>
                </div>

                <div className="space-y-3 border-t border-slate-900/10 pt-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-950">
                      {selectedItem.settingLabel}
                    </span>
                    <span className="text-sm text-slate-600">
                      現在設定：<strong className="font-semibold text-slate-950">{selectedItem.currentOption}</strong>
                    </span>
                  </div>

                  <div
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                    role="radiogroup"
                    aria-label={selectedItem.settingLabel}
                  >
                    {selectedItem.options.map(opt => {
                      const active = chosenOption === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setChosenOption(opt)}
                          className={`ui-control rounded-xl px-4 py-3 text-left text-sm cursor-pointer ${
                            active ? activeChoiceClass : idleChoiceClass
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {errorFeedback && (
                    <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50/90 px-3.5 py-2.5 text-sm font-semibold text-rose-900">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errorFeedback}</span>
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onSubmitOption(selectedItem, chosenOption)}
                      className={`ui-control w-full rounded-xl px-4 py-3 text-sm font-semibold cursor-pointer ${primaryBtnClass}`}
                    >
                      設定を保存する
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
