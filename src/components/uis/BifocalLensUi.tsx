import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Archive,
  Layers,
  RotateCcw
} from 'lucide-react';
import { DOMAIN_AREAS } from '../../data/uiCatalog';
import { pickCandidateItem } from '../../data/domainTasks';
import { domainIcon } from './CoreNavUis';
import type { AdaptiveUiViewProps } from './types';

export const BifocalLensUi: React.FC<AdaptiveUiViewProps> = ({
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
  const domainCandidate = pickCandidateItem(items, mission, activeDomain, isHit);
  const lensItem = selectedItem ?? domainCandidate;

  const [lensChoice, setLensChoice] = useState<string>(lensItem.currentOption);

  useEffect(() => {
    setLensChoice(lensItem.currentOption);
  }, [lensItem.id, lensItem.currentOption]);

  const handleOptionSelect = (opt: string) => {
    setLensChoice(opt);
    if (!selectedItem || selectedItem.id !== lensItem.id) {
      onOpenItem(lensItem, { shortcut: lensItem.id === domainCandidate.id && !selectedItem });
    }
  };

  const handleLensCommit = () => {
    onSubmitOption(lensItem, lensChoice);
  };

  const isRecommendedView = lensItem.id === domainCandidate.id && (!selectedItem || selectedItem.id === domainCandidate.id);

  return (
    <div
      className={`animate-stage-enter min-h-screen bg-[#f4f6fb] text-zinc-900 pb-20 ${
        isNeutral ? 'font-lms-standard' : 'font-ui-modern'
      }`}
    >
      <header data-ui-role="nav-container" className="sticky top-0 z-30 border-b-2 border-[#1e3a8a] bg-white px-6 py-2.5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-[#1e3a8a]" aria-hidden="true" />
            <div>
              <span className="text-lg font-bold tracking-tight text-[#1e3a8a]">
                BifocalLens
              </span>
              <span className="ml-2.5 text-sm text-slate-500">双焦点フォーカス＆全件コンテキスト棚</span>
            </div>
          </div>

          <nav aria-label="双焦点メニュー" className="flex flex-wrap gap-1.5">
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
                      ? 'bg-[#1e3a8a] text-white'
                      : 'text-slate-600 hover:bg-blue-50 hover:text-[#1e3a8a]'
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

      <main className="mx-auto max-w-6xl px-6 py-4 space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-zinc-950">{areaDef.heading}</h1>
          </div>
          <span className="font-ui-mono text-xs text-zinc-500 tabular-nums">
            上段レンズ即時編集 ＋ 下段 {items.length}件常時表示
          </span>
        </div>

        {/* 上段：双焦点フォーカスレンズ（選択中の1件または推論候補を即編集可能な状態で拡大） */}
        <section
          aria-label="双焦点フォーカスレンズ"
          data-ui-role="banner-insert"
          className="animate-panel-reveal rounded-xl border-2 border-[#1e3a8a] bg-white p-4"
        >
          {lensItem.isArchived ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
                <div className="flex items-center gap-2 text-zinc-900">
                  <Archive className="h-4 w-4 text-zinc-600" aria-hidden="true" />
                  <span className="rounded bg-zinc-200 px-2.5 py-0.5 text-sm font-semibold text-zinc-900">
                    2025年度・受付終了記録
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onBackToList}
                  className="ui-control inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>推奨候補へレンズを戻す</span>
                </button>
              </div>
              <h2 className="text-xl font-bold text-zinc-950">{lensItem.title}</h2>
              <p className="text-sm text-zinc-700 leading-relaxed">{lensItem.description}</p>
              <div className="rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm font-medium text-zinc-800">
                前年度の終了記録のため編集できません．すぐ下の「全件コンテキスト棚」から2026年度の項目を選んでレンズへ呼び出してください．
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr] items-start">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="rounded bg-[#1e3a8a] px-2.5 py-0.5 font-semibold text-white whitespace-nowrap">
                    {isRecommendedView ? 'レンズ注視候補' : '手動呼出し中'}
                  </span>
                  <span className="rounded bg-zinc-100 px-2.5 py-0.5 font-semibold text-zinc-800 whitespace-nowrap">
                    {lensItem.statusLabel}
                  </span>
                  <span className="font-ui-mono text-zinc-600 tabular-nums">{lensItem.dateLabel}</span>
                </div>

                <h2 className="text-2xl font-bold tracking-tight text-zinc-950">{lensItem.title}</h2>
                <div className="text-sm font-medium text-zinc-600">
                  {lensItem.contextLabel} ／ 現在設定：<span className="font-bold text-zinc-950">{lensItem.currentOption}</span>
                </div>
                <p className="text-base leading-relaxed text-zinc-800">{lensItem.description}</p>

                {!isNeutral && isRecommendedView && (
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 space-y-1">
                    <div className="text-sm font-semibold text-zinc-800">システム抽出根拠（透明化表示）</div>
                    <div className="flex flex-wrap gap-1.5 text-sm text-zinc-700">
                      <span className="rounded border border-zinc-200 bg-white px-2 py-0.5">
                        2026年度現行項目
                      </span>
                      <span className="rounded border border-zinc-200 bg-white px-2 py-0.5">
                        領域一致（{areaDef.label}）
                      </span>
                      <span className="rounded border border-zinc-200 bg-white px-2 py-0.5">
                        状態：{lensItem.statusLabel}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-zinc-200 pt-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0 space-y-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-bold text-zinc-950">{lensItem.settingLabel}</span>
                  <span className="text-sm text-zinc-500">違う場合は下棚から切替</span>
                </div>

                <div className="space-y-1.5" role="radiogroup" aria-label={lensItem.settingLabel}>
                  {lensItem.options.map(opt => {
                    const active = lensChoice === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleOptionSelect(opt)}
                        className={`ui-control w-full rounded-lg border px-3.5 py-2.5 text-left text-sm cursor-pointer ${
                          active
                            ? 'border-2 border-zinc-900 bg-zinc-100 font-bold text-zinc-950'
                            : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {errorFeedback && (
                  <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-900">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorFeedback}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleLensCommit}
                  className="ui-control w-full rounded-lg bg-[#1e3a8a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#172554] cursor-pointer"
                >
                  この内容で確定する
                </button>
              </div>
            </div>
          )}
        </section>

        {/* 下段：1px区切りの1行コンテキスト棚（省略・折りたたみ一切なし） */}
        <section
          aria-label="全件コンテキスト棚"
          data-ui-role="list-container"
          className="overflow-hidden rounded-xl border border-zinc-200 bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-5 py-2.5 text-sm">
            <span className="font-bold text-zinc-900">
              同領域の全項目（{items.length}件・省略なし常時表示）
            </span>
            <span className="text-zinc-600">対象が異なる場合は行をクリックして上段レンズへ切替</span>
          </div>

          <div className="divide-y divide-zinc-200">
            {items.map((item, idx) => {
              const inLens = item.id === lensItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-ui-role="work-item"
                  data-ui-key={item.id}
                  data-ui-spot={inLens ? 'true' : undefined}
                  onClick={() => onOpenItem(item)}
                  className={`ui-control flex w-full items-center justify-between gap-4 px-4 py-2 text-left cursor-pointer ${
                    inLens
                      ? 'bg-zinc-100'
                      : item.isArchived
                        ? 'bg-zinc-50/70 text-zinc-500 hover:bg-zinc-100/70'
                        : 'bg-white hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="font-ui-mono text-sm text-zinc-400 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-base font-semibold text-zinc-950">{item.title}</span>
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                        item.isArchived
                          ? 'bg-zinc-200 text-zinc-700'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {item.statusLabel}
                    </span>
                    <span className="text-sm text-zinc-500 whitespace-nowrap">{item.contextLabel}</span>
                  </div>

                  <div className="flex items-center gap-3 text-sm shrink-0">
                    <span className="font-ui-mono text-zinc-600 tabular-nums whitespace-nowrap">
                      {item.dateLabel}
                    </span>
                    <span className="text-zinc-600 whitespace-nowrap">現在：{item.currentOption}</span>
                    <span
                      className={`rounded-md px-2.5 py-1 font-semibold whitespace-nowrap ${
                        inLens
                          ? 'bg-zinc-900 text-white'
                          : 'border border-zinc-300 bg-white text-zinc-800'
                      }`}
                    >
                      {inLens ? 'レンズ表示中' : 'レンズへ呼ぶ'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
