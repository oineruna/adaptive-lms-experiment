import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Archive,
  ChevronLeft,
  Clock,
  FileText,
  GitBranch,
  Lock,
  Mail,
  SlidersHorizontal,
  Tag
} from 'lucide-react';
import type { ChromeMode, UiVariantId, WorkItem } from '../../types/experiment';

interface SharedDetailPanelProps {
  item: WorkItem;
  uiId?: UiVariantId;
  chromeMode?: ChromeMode;
  mode?: 'select' | 'segmented' | 'large';
  requireSafeConfirm?: boolean;
  errorFeedback: string;
  onBack: () => void;
  onSubmitOption: (item: WorkItem, option: string) => void;
}

function metaLabelForDomain(domain: WorkItem['domain']): string {
  switch (domain) {
    case 'evaluations':
      return '得点';
    case 'courses':
      return '曜日・時限';
    case 'submissions':
      return '締切';
    case 'announcements':
      return '日時';
    case 'alerts':
      return '配信枠';
  }
}

interface InlineSkin {
  fontClass: string;
  container: string;
  badge: string;
  archiveBox: string;
  backBtn: string;
  primaryBtn: string;
  activeOption: string;
  idleOption: string;
  optionShape: 'select' | 'rows' | 'chips' | 'grid';
  saveLabel: string;
}

function getInlineSkin(uiId: UiVariantId | undefined, chromeMode: ChromeMode | undefined): InlineSkin {
  if (chromeMode === 'controlled-neutral') {
    const isLarge = uiId === 'u15';
    return {
      fontClass: 'font-lms-standard',
      container: isLarge
        ? 'rounded-lg border-2 border-zinc-900 bg-white'
        : 'rounded-lg border border-zinc-200 bg-white',
      badge: 'rounded bg-zinc-100 text-zinc-800',
      archiveBox: 'rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-800',
      backBtn: 'rounded-md border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100',
      primaryBtn: 'rounded-md bg-zinc-900 text-white hover:bg-zinc-800',
      activeOption: 'border-2 border-zinc-900 bg-zinc-100 text-zinc-950 font-bold',
      idleOption: 'border border-zinc-300 bg-white text-zinc-800 hover:border-zinc-500',
      optionShape: isLarge ? 'grid' : 'rows',
      saveLabel: '設定を保存する'
    };
  }

  switch (uiId) {
    case 'u07':
      return {
        fontClass: 'font-ui-modern',
        container: 'rounded-xl border border-stone-200 bg-white',
        badge: 'rounded-md bg-orange-100 text-[#9a3412]',
        archiveBox: 'rounded-lg border border-stone-200 bg-stone-50 text-stone-800',
        backBtn: 'rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100',
        primaryBtn: 'rounded-lg bg-[#c2410c] text-white hover:bg-[#9a3412]',
        activeOption: 'border-2 border-[#c2410c] bg-orange-50 text-[#7c2d12] font-bold',
        idleOption: 'border border-stone-200 bg-white text-stone-800 hover:bg-stone-50',
        optionShape: 'rows',
        saveLabel: 'コマンド実行して保存'
      };
    case 'u08':
      return {
        fontClass: 'font-ui-rounded',
        container: 'rounded-2xl border-2 border-slate-200 bg-white',
        badge: 'rounded-full bg-green-100 text-green-900',
        archiveBox: 'rounded-2xl border-2 border-slate-200 bg-slate-50 text-slate-800',
        backBtn: 'rounded-full border-2 border-slate-300 bg-white text-slate-800 hover:bg-slate-100',
        primaryBtn: 'rounded-2xl border-b-4 border-green-900 bg-green-600 text-white hover:bg-green-700',
        activeOption: 'border-2 border-b-4 border-green-700 bg-green-50 text-green-950 font-bold',
        idleOption: 'border-2 border-b-4 border-slate-200 bg-white text-slate-800 hover:border-slate-300',
        optionShape: 'grid',
        saveLabel: '確定して次へ進む'
      };
    case 'u13':
      return {
        fontClass: 'font-ui-modern',
        container: 'rounded-xl border border-[#d3e3fd] bg-white',
        badge: 'rounded-full bg-[#d3e3fd] text-[#0842a0]',
        archiveBox: 'rounded-xl border border-[#d3e3fd] bg-[#f6f8fc] text-slate-800',
        backBtn: 'rounded-full border border-slate-300 bg-white text-[#0b57d0] hover:bg-[#f6f8fc]',
        primaryBtn: 'rounded-full bg-[#0b57d0] text-white hover:bg-blue-700',
        activeOption: 'border-2 border-[#0b57d0] bg-[#e8f0fe] text-[#0842a0] font-bold',
        idleOption: 'border border-slate-200 bg-white text-slate-800 hover:bg-[#f6f8fc]',
        optionShape: 'chips',
        saveLabel: 'トレイ設定を保存'
      };
    case 'u16':
      return {
        fontClass: 'font-ui-modern',
        container: 'rounded-lg border border-slate-200 bg-white',
        badge: 'rounded bg-[#e5f0ff] text-[#004ec4]',
        archiveBox: 'rounded-lg border border-slate-200 bg-slate-50 text-slate-800',
        backBtn: 'rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100',
        primaryBtn: 'rounded-md bg-[#0061e0] text-white hover:bg-[#004ec4]',
        activeOption: 'border-2 border-[#0061e0] bg-[#edf4ff] text-[#003b96] font-bold',
        idleOption: 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
        optionShape: 'rows',
        saveLabel: '設定を保存する'
      };
    case 'u17':
      return {
        fontClass: 'font-ui-rounded',
        container: 'rounded-xl border border-teal-200 bg-white',
        badge: 'rounded-full bg-teal-100 text-teal-900',
        archiveBox: 'rounded-xl border border-teal-200 bg-teal-50/60 text-teal-950',
        backBtn: 'rounded-full border border-slate-300 bg-white text-teal-800 hover:bg-teal-50',
        primaryBtn: 'rounded-full bg-teal-700 text-white hover:bg-teal-800',
        activeOption: 'border-2 border-teal-700 bg-teal-50 text-teal-950 font-bold',
        idleOption: 'border border-slate-200 bg-white text-slate-800 hover:border-teal-400',
        optionShape: 'chips',
        saveLabel: 'この返答で設定する'
      };
    case 'u20':
      return {
        fontClass: 'font-ui-modern',
        container: 'rounded-xl border border-green-200 bg-white',
        badge: 'rounded-md bg-green-100 text-[#14532d]',
        archiveBox: 'rounded-xl border border-green-200 bg-green-50/60 text-stone-800',
        backBtn: 'rounded-lg border border-stone-300 bg-white text-[#14532d] hover:bg-green-50',
        primaryBtn: 'rounded-lg bg-[#14532d] text-white hover:bg-[#166534]',
        activeOption: 'border-2 border-[#14532d] bg-green-50 text-[#14532d] font-bold',
        idleOption: 'border border-stone-200 bg-white text-stone-800 hover:border-[#14532d]',
        optionShape: 'grid',
        saveLabel: '設定を保存する'
      };
    case 'u22':
      return {
        fontClass: 'font-ui-modern',
        container: 'rounded-lg border border-rose-200 bg-white',
        badge: 'rounded bg-rose-100 text-[#9f1239]',
        archiveBox: 'rounded-lg border border-rose-200 bg-rose-50/50 text-stone-800',
        backBtn: 'rounded-lg border border-stone-300 bg-white text-[#9f1239] hover:bg-rose-50',
        primaryBtn: 'rounded-lg bg-[#be123c] text-white hover:bg-[#9f1239]',
        activeOption: 'border-2 border-[#be123c] bg-[#be123c] text-white font-bold',
        idleOption: 'border border-stone-300 bg-white text-stone-800 hover:border-[#be123c]',
        optionShape: 'chips',
        saveLabel: 'ハブ設定を更新'
      };
    case 'u09':
      return {
        fontClass: 'font-lms-standard',
        container: 'rounded-lg border border-sky-200 bg-white',
        badge: 'rounded bg-sky-100 text-[#0c4a6e]',
        archiveBox: 'rounded-lg border border-sky-200 bg-sky-50 text-slate-800',
        backBtn: 'rounded-md border border-sky-300 bg-white text-[#0c4a6e] hover:bg-sky-50',
        primaryBtn: 'rounded-md bg-[#0284c7] text-white hover:bg-[#0369a1]',
        activeOption: 'border-2 border-[#0284c7] bg-sky-50 text-[#0c4a6e] font-bold',
        idleOption: 'border border-slate-300 bg-white text-slate-800 hover:border-[#0284c7]',
        optionShape: 'select',
        saveLabel: '設定を保存する'
      };
    case 'u24':
      return {
        fontClass: 'font-lms-standard',
        container: 'rounded-lg border border-amber-200 bg-white',
        badge: 'rounded bg-amber-100 text-[#78350f]',
        archiveBox: 'rounded-lg border border-amber-200 bg-amber-50 text-stone-800',
        backBtn: 'rounded-md border border-stone-300 bg-white text-[#78350f] hover:bg-amber-50',
        primaryBtn: 'rounded-md bg-[#b45309] text-white hover:bg-[#92400e]',
        activeOption: 'border-2 border-[#b45309] bg-amber-50 text-[#78350f] font-bold',
        idleOption: 'border border-stone-300 bg-white text-stone-800 hover:border-[#b45309]',
        optionShape: 'select',
        saveLabel: '設定を保存する'
      };
    case 'u00':
    default:
      return {
        fontClass: 'font-lms-standard',
        container: 'rounded-lg border border-slate-200 bg-white',
        badge: 'rounded bg-slate-100 text-slate-800',
        archiveBox: 'rounded-lg border border-slate-200 bg-slate-50 text-slate-800',
        backBtn: 'rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-100',
        primaryBtn: 'rounded-md bg-[#1e293b] text-white hover:bg-slate-800',
        activeOption: 'border-2 border-[#1e293b] bg-slate-50 text-slate-950 font-bold',
        idleOption: 'border border-slate-300 bg-white text-slate-800 hover:border-slate-500',
        optionShape: 'select',
        saveLabel: '設定を保存する'
      };
  }
}

export const SharedDetailPanel: React.FC<SharedDetailPanelProps> = ({
  item,
  uiId,
  chromeMode = 'distinct-identities',
  mode = 'select',
  requireSafeConfirm = false,
  errorFeedback,
  onBack,
  onSubmitOption
}) => {
  const [chosen, setChosen] = useState<string>(item.currentOption);
  const [awaitingConfirm, setAwaitingConfirm] = useState(false);

  const isNeutral = chromeMode === 'controlled-neutral';
  const skin = getInlineSkin(uiId, chromeMode);

  useEffect(() => {
    setChosen(item.currentOption);
    setAwaitingConfirm(false);
  }, [item.id, item.currentOption]);

  const handleChoose = (opt: string) => {
    setChosen(opt);
    setAwaitingConfirm(false);
  };

  const handlePrimarySaveClick = () => {
    if (requireSafeConfirm && !awaitingConfirm) {
      setAwaitingConfirm(true);
      return;
    }
    onSubmitOption(item, chosen);
  };

  const renderError = () =>
    errorFeedback ? (
      <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-900">
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{errorFeedback}</span>
      </div>
    ) : null;

  const renderSafeConfirmBox = () =>
    requireSafeConfirm && awaitingConfirm ? (
      <div className="animate-panel-reveal rounded-lg border-2 border-zinc-900 bg-zinc-50 p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-zinc-950">
          <Lock className="h-4 w-4 text-zinc-900" aria-hidden="true" />
          <span>誤操作防止：変更前後を最終確認してください</span>
        </div>
        <div className="grid grid-cols-1 gap-2 rounded-md border border-zinc-300 bg-white p-3 text-sm sm:grid-cols-2">
          <div>
            <span className="text-zinc-500">変更前：</span>
            <span className="font-semibold text-zinc-800">{item.currentOption}</span>
          </div>
          <div>
            <span className="text-zinc-500">変更後：</span>
            <span className="font-bold text-zinc-950 underline decoration-2 underline-offset-4">{chosen}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSubmitOption(item, chosen)}
            className="ui-control inline-flex items-center gap-2 rounded-md bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>確認して変更を確定</span>
          </button>
          <button
            type="button"
            onClick={() => setAwaitingConfirm(false)}
            className="ui-control rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
          >
            戻って修正する
          </button>
        </div>
      </div>
    ) : null;

  // 2025年度アーカイブ項目（共通動作）
  if (item.isArchived) {
    const isSharpGov = uiId === 'u15';
    return (
      <div
        className={`animate-panel-reveal p-6 space-y-4 ${
          isSharpGov
            ? 'font-lms-standard rounded-none border-2 border-slate-950 bg-white'
            : `${skin.fontClass} ${skin.container}`
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
          <div className="flex items-center gap-2.5 text-zinc-900">
            <Archive className="h-5 w-5 text-zinc-600" aria-hidden="true" />
            <span
              className={`px-3 py-0.5 text-sm font-semibold whitespace-nowrap ${
                isSharpGov ? 'rounded-none border border-slate-900 bg-amber-100 text-slate-950' : skin.badge
              }`}
            >
              2025年度・受付終了
            </span>
          </div>
          <button
            type="button"
            onClick={onBack}
            className={`ui-control inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer ${
              isSharpGov ? 'rounded-none border-2 border-slate-950 bg-white text-slate-950 hover:bg-slate-100' : skin.backBtn
            }`}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>一覧に戻る</span>
          </button>
        </div>

        <h3 className="text-xl font-bold text-zinc-950">{item.title}</h3>
        <p className="text-base leading-relaxed text-zinc-700">{item.description}</p>

        <div
          className={`px-4 py-3 text-sm font-medium ${
            isSharpGov ? 'rounded-none border-2 border-slate-900 bg-slate-100 text-slate-950' : skin.archiveBox
          }`}
        >
          この項目は前年度（2025年度）の終了済み記録のため変更できません．一覧へ戻って2026年度の項目を選択してください．
        </div>

        <button
          type="button"
          onClick={onBack}
          className={`ui-control inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
            isSharpGov ? 'rounded-none bg-slate-950 text-white hover:bg-slate-800' : skin.primaryBtn
          }`}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>2026年度の項目へ戻る</span>
        </button>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 1. GOV.UK Summary List Layout (U15: 公的標準表＋正方形ラジオ・標準文字サイズ＆0pxスクロール)
  // ------------------------------------------------------------------
  if (uiId === 'u15' || mode === 'large') {
    return (
      <div className="font-lms-standard animate-panel-reveal rounded-none border-2 border-slate-950 bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-sm font-semibold tracking-wider text-slate-700">
              2026年度後期 ／ {item.contextLabel}
            </div>
            <h3 className="mt-1 text-xl font-semibold text-slate-950">{item.title}</h3>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="ui-control inline-flex items-center gap-1 border border-slate-900 bg-white px-3 py-1 text-sm font-semibold text-slate-950 hover:bg-amber-100 whitespace-nowrap cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>一覧へ戻る</span>
          </button>
        </div>

        <dl className="divide-y divide-slate-300 border-y border-slate-300 text-sm">
          <div className="grid grid-cols-1 gap-1 py-1.5 sm:grid-cols-3">
            <dt className="font-semibold text-slate-900">進行ステータス</dt>
            <dd className="sm:col-span-2 text-slate-800">{item.statusLabel}</dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-1.5 sm:grid-cols-3">
            <dt className="font-semibold text-slate-900">期限・枠</dt>
            <dd className="sm:col-span-2 text-slate-800 tabular-nums">{item.dateLabel}</dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-1.5 sm:grid-cols-3">
            <dt className="font-semibold text-slate-900">現在の登録内容</dt>
            <dd className="sm:col-span-2 font-semibold text-slate-950">{item.currentOption}</dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-1.5 sm:grid-cols-3">
            <dt className="font-semibold text-slate-900">案内・補足</dt>
            <dd className="sm:col-span-2 text-slate-800 leading-relaxed">{item.description}</dd>
          </div>
        </dl>

        <fieldset className="space-y-2.5">
          <legend className="text-base font-semibold text-slate-950">{item.settingLabel}</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label={item.settingLabel}>
            {item.options.map(opt => {
              const active = chosen === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleChoose(opt)}
                  className={`ui-control flex w-full items-center gap-3 rounded-none border-2 px-4 py-2.5 text-left text-sm cursor-pointer ${
                    active
                      ? 'border-slate-950 bg-amber-100 text-slate-950 font-semibold'
                      : 'border-slate-500 bg-white text-slate-950 hover:border-slate-950'
                  }`}
                >
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-none border-2 border-slate-950 bg-white">
                    {active && <span className="h-2 w-2 bg-slate-950" />}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {renderError()}
        {renderSafeConfirmBox() ?? (
          <button
            type="button"
            onClick={handlePrimarySaveClick}
            className="ui-control rounded-none border-b-4 border-slate-700 bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap cursor-pointer"
          >
            設定を保存する
          </button>
        )}
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 2. Google Classroom Assignment View (U01: 緑ストリーム＋右提出枠)
  // ------------------------------------------------------------------
  if (!isNeutral && uiId === 'u01') {
    return (
      <div className="font-ui-rounded animate-panel-reveal space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dadce0] pb-3">
          <button
            type="button"
            onClick={onBack}
            className="ui-control inline-flex items-center gap-1.5 rounded-lg border-2 border-[#137333] bg-[#f1f8f3] px-4 py-1.5 text-sm font-bold text-[#137333] hover:bg-[#e6f4ea] whitespace-nowrap cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>一覧に戻る</span>
          </button>
          <span className="text-sm font-medium text-[#5f6368]">
            クラス ＞ {item.contextLabel} ＞ 課題設定
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] items-start">
          <div className="space-y-4">
            <div className="flex items-start gap-3.5 border-b border-[#137333] pb-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#137333] text-white">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[22px] font-medium leading-snug text-[#137333]">{item.title}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#5f6368] tabular-nums">
                  <span>{item.contextLabel}</span>
                  <span>期限・枠：{item.dateLabel}</span>
                </div>
              </div>
            </div>

            <p className="text-base leading-relaxed text-[#3c4043]">{item.description}</p>

            <div className="rounded-lg border border-[#dadce0] bg-[#f8f9fa] px-4 py-3 text-sm text-[#3c4043]">
              現在反映中の設定：<span className="font-bold text-[#137333]">{item.currentOption}</span>
            </div>
          </div>

          <aside className="rounded-xl border border-[#dadce0] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-base font-medium text-[#3c4043]">あなたの設定（提出枠）</h4>
              <span className="text-sm font-semibold text-[#137333] whitespace-nowrap">
                {item.statusLabel}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-sm font-medium text-[#5f6368]">{item.settingLabel}</div>
              <div className="space-y-1.5" role="radiogroup" aria-label={item.settingLabel}>
                {item.options.map(opt => {
                  const active = chosen === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleChoose(opt)}
                      className={`ui-control flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm cursor-pointer ${
                        active
                          ? 'border-2 border-[#137333] bg-[#e6f4ea] text-[#0d652d] font-bold'
                          : 'border-[#dadce0] bg-white text-[#3c4043] hover:bg-[#f8f9fa]'
                      }`}
                    >
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {renderError()}

            <button
              type="button"
              onClick={handlePrimarySaveClick}
              className="ui-control w-full rounded-md bg-[#137333] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0d652d] cursor-pointer"
            >
              変更を確定・提出
            </button>
          </aside>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 3. Google Calendar Event Inspector (U03: サンセリフ＋統一ブルー指標)
  // ------------------------------------------------------------------
  if (!isNeutral && uiId === 'u03') {
    return (
      <div className="font-ui-modern animate-panel-reveal mx-auto max-w-2xl overflow-hidden rounded-2xl border border-[#dadce0] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#e8eaed] bg-[#f8f9fa] px-5 py-3">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#3c4043]">
            <span className="h-3.5 w-3.5 rounded-sm bg-[#1a73e8]" />
            <span>スケジュール予定の詳細設定</span>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="ui-control inline-flex items-center gap-1.5 rounded-md border border-[#dadce0] bg-white px-3 py-1.5 text-sm font-medium text-[#3c4043] hover:bg-[#f1f3f4] whitespace-nowrap cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>予定一覧へ戻る</span>
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-[20px_1fr] items-start gap-x-4">
            <span className="mt-2 h-4 w-4 rounded bg-[#1a73e8]" />
            <div>
              <h3 className="text-[22px] font-medium text-[#202124] leading-snug">{item.title}</h3>
              <div className="mt-1 text-sm text-[#5f6368] tabular-nums">{item.dateLabel}</div>
            </div>
          </div>

          <div className="grid grid-cols-[20px_1fr] items-center gap-x-4 text-sm text-[#3c4043]">
            <Clock className="h-4 w-4 text-[#5f6368]" aria-hidden="true" />
            <span>
              状態：{item.statusLabel} ／ 区分：{item.contextLabel} ／ 現在設定：{item.currentOption}
            </span>
          </div>

          <div className="grid grid-cols-[20px_1fr] items-start gap-x-4 text-sm text-[#3c4043]">
            <FileText className="mt-0.5 h-4 w-4 text-[#5f6368]" aria-hidden="true" />
            <p className="leading-relaxed">{item.description}</p>
          </div>

          <div className="grid grid-cols-[20px_1fr] items-start gap-x-4 border-t border-[#e8eaed] pt-5">
            <SlidersHorizontal className="mt-1 h-4 w-4 text-[#1a73e8]" aria-hidden="true" />
            <div className="space-y-3">
              <div className="text-sm font-semibold text-[#202124]">{item.settingLabel}</div>
              <div className="space-y-1.5" role="radiogroup" aria-label={item.settingLabel}>
                {item.options.map(opt => {
                  const active = chosen === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleChoose(opt)}
                      className={`ui-control flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm cursor-pointer ${
                        active
                          ? 'bg-[#e8f0fe] text-[#174ea6] font-semibold'
                          : 'bg-white text-[#3c4043] hover:bg-[#f1f3f4]'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                          active ? 'border-[#1a73e8]' : 'border-[#5f6368]'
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

          {renderError()}

          <div className="flex items-center justify-end gap-2.5 border-t border-[#e8eaed] pt-4">
            <button
              type="button"
              onClick={onBack}
              className="ui-control rounded-md px-4 py-2 text-sm font-medium text-[#5f6368] hover:bg-[#f1f3f4] cursor-pointer"
            >
              キャンセル
            </button>
            <button
              type="button"
              onClick={handlePrimarySaveClick}
              className="ui-control rounded-md bg-[#1a73e8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1765cc] cursor-pointer"
            >
              設定を保存する
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 4. Trello Card Detail Modal Body (U02: カード詳細＋右アクション列)
  // ------------------------------------------------------------------
  if (!isNeutral && uiId === 'u02') {
    return (
      <div className="font-ui-modern animate-panel-reveal rounded-xl bg-[#f4f5f7] p-6 text-[#172b4d] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-300 pb-4">
          <div>
            <div className="text-sm text-[#44546f]">
              リスト <span className="font-semibold underline">{item.statusLabel}</span> 内のカード
            </div>
            <h3 className="mt-1 text-xl font-semibold text-[#172b4d]">{item.title}</h3>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="ui-control rounded bg-[#e2e4e9] px-4 py-2 text-sm font-semibold text-[#172b4d] hover:bg-[#d5d8de] whitespace-nowrap cursor-pointer"
          >
            ボードへ戻る
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_220px] items-start">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="rounded bg-[#dfe1e6] px-2.5 py-1 font-medium text-[#172b4d]">
                関連：{item.contextLabel}
              </span>
              <span className="rounded bg-sky-100 px-2.5 py-1 font-medium text-sky-900 tabular-nums">
                {metaLabelForDomain(item.domain)}：{item.dateLabel}
              </span>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-semibold text-[#44546f]">カード詳細</div>
              <div className="rounded-lg border border-slate-200 bg-white p-4 text-base leading-relaxed text-[#172b4d]">
                {item.description}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-semibold text-[#44546f]">{item.settingLabel}</div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label={item.settingLabel}>
                {item.options.map(opt => {
                  const active = chosen === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleChoose(opt)}
                      className={`ui-control rounded-md border-2 px-3.5 py-2.5 text-left text-sm whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[#0c66e4] bg-sky-50 font-semibold text-[#09326c]'
                          : 'border-slate-200 bg-white font-medium text-[#172b4d] hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {renderError()}
          </div>

          <aside className="space-y-3">
            <div className="text-sm font-semibold text-[#44546f]">カード操作</div>
            <div className="rounded-md bg-white p-4 border border-slate-200 text-sm space-y-1">
              <div className="text-[#44546f]">現在の値</div>
              <div className="font-semibold text-[#172b4d]">{item.currentOption}</div>
            </div>
            <button
              type="button"
              onClick={handlePrimarySaveClick}
              className="ui-control w-full rounded bg-[#0c66e4] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0055cc] cursor-pointer"
            >
              カードへ変更を保存
            </button>
            <button
              type="button"
              onClick={onBack}
              className="ui-control w-full rounded bg-[#e2e4e9] px-4 py-2 text-sm font-medium text-[#172b4d] hover:bg-[#d5d8de] cursor-pointer"
            >
              保存せず閉じる
            </button>
          </aside>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 5. GitHub Issue Split View (U04: GitHubグレースケール＋緑統一)
  // ------------------------------------------------------------------
  if (!isNeutral && uiId === 'u04') {
    const numericSuffix = item.id.replace(/\D/g, '').slice(-2).padStart(2, '0');
    const issueTag = `#1${numericSuffix}`;
    return (
      <div className="font-ui-modern animate-panel-reveal space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#d0d7de] pb-3">
          <div className="space-y-1">
            <h3 className="text-xl font-semibold text-[#1f2328]">
              {item.title}{' '}
              <span className="font-ui-mono font-normal text-[#656d76] tabular-nums">
                {issueTag}
              </span>
            </h3>
            <div className="flex flex-wrap items-center gap-2.5 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1f883d] px-3 py-0.5 text-sm font-semibold text-white">
                <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.statusLabel}</span>
              </span>
              <span className="text-[#656d76]">
                {item.contextLabel} · {item.dateLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="ui-control inline-flex items-center gap-1.5 rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3.5 py-1.5 text-sm font-medium text-[#1f2328] hover:bg-[#eaeef2] whitespace-nowrap cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Issue一覧へ戻る</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_270px] items-start">
          <div className="space-y-3">
            <div className="overflow-hidden rounded-md border border-[#d0d7de] bg-white">
              <div className="border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-1.5 text-sm text-[#656d76]">
                教務課システムログ · {item.dateLabel}
              </div>
              <div className="px-4 py-3 text-base leading-relaxed text-[#1f2328]">{item.description}</div>
            </div>

            <div className="rounded-md border border-[#d0d7de] bg-white p-3.5 space-y-2.5">
              <div className="text-sm font-semibold text-[#1f2328]">{item.settingLabel}</div>
              <div className="space-y-1.5" role="radiogroup" aria-label={item.settingLabel}>
                {item.options.map((opt, idx) => {
                  const active = chosen === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleChoose(opt)}
                      className={`ui-control flex w-full items-center justify-between rounded-md border px-3.5 py-2 text-left text-sm cursor-pointer ${
                        active
                          ? 'border-2 border-[#1f883d] bg-[#dafbe1]/60 font-bold text-[#116329]'
                          : 'border-[#d0d7de] bg-white text-[#1f2328] hover:bg-[#f6f8fa]'
                      }`}
                    >
                      <span>{opt}</span>
                      <span className="font-ui-mono text-sm text-[#656d76] tabular-nums">
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              {renderError()}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handlePrimarySaveClick}
                  className="ui-control rounded-md bg-[#1f883d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1a7f37] cursor-pointer"
                >
                  設定を確定して記録
                </button>
              </div>
            </div>
          </div>

          <aside className="divide-y divide-[#d0d7de] text-sm">
            <div className="pb-3 space-y-1">
              <div className="font-semibold text-[#656d76]">対象科目・分類</div>
              <div className="font-medium text-[#1f2328]">{item.contextLabel}</div>
            </div>
            <div className="py-3 space-y-1">
              <div className="font-semibold text-[#656d76]">現在の設定値</div>
              <div className="inline-block rounded-full border border-[#d0d7de] bg-[#f6f8fa] px-2.5 py-0.5 font-semibold text-[#1f2328]">
                {item.currentOption}
              </div>
            </div>
            <div className="py-3 space-y-1">
              <div className="font-semibold text-[#656d76]">締切・実施日</div>
              <div className="text-[#1f2328] tabular-nums">{item.dateLabel}</div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 6. Outlook Reading Pane (U05: 件名ヘッダ＋差出モノグラム＋保存ペイン)
  // ------------------------------------------------------------------
  if (!isNeutral && uiId === 'u05') {
    return (
      <div className="font-ui-modern animate-panel-reveal space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edebe9] pb-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0f6cbd]">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{item.contextLabel}</span>
          </div>
          <span className="text-sm text-[#605e5c]">現在：{item.currentOption}</span>
        </div>

        <h3 className="text-lg font-bold text-[#252423]">{item.title}</h3>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-[#faf9f8] px-3.5 py-2.5 border border-[#edebe9]">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0f6cbd] text-sm font-bold text-white">
              学
            </span>
            <div className="text-sm">
              <div className="font-semibold text-[#252423]">学修支援通知システム</div>
              <div className="text-[#605e5c]">状態：{item.statusLabel}</div>
            </div>
          </div>
          <div className="text-sm text-[#605e5c] tabular-nums">{item.dateLabel}</div>
        </div>

        <p className="text-base leading-relaxed text-[#323130]">{item.description}</p>

        <div className="border-t border-[#edebe9] pt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-[#252423]">{item.settingLabel}</span>
            <span className="text-[#605e5c]">現在：{item.currentOption}</span>
          </div>

          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={item.settingLabel}>
            {item.options.map(opt => {
              const active = chosen === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className={`ui-control rounded border px-3.5 py-2 text-sm cursor-pointer ${
                    active
                      ? 'border-2 border-[#0f6cbd] bg-[#eff6fc] font-bold text-[#004578]'
                      : 'border-[#d2d0ce] bg-white text-[#323130] hover:bg-[#f3f2f1]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {renderError()}

          <div className="pt-1">
            <button
              type="button"
              onClick={handlePrimarySaveClick}
              className="ui-control rounded bg-[#0f6cbd] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115ea3] cursor-pointer"
            >
              設定を保存する
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 7. Amazon Product + Right BuyBox (U11: スレート×統一アンバー色調)
  // ------------------------------------------------------------------
  if (!isNeutral && uiId === 'u11') {
    return (
      <div className="font-ui-modern animate-panel-reveal grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px] items-start">
        <div className="rounded-lg border border-stone-200 bg-white p-6 space-y-4">
          <div className="text-sm text-stone-500">
            提出物・詳細 › <span className="text-[#b45309] font-medium">{item.contextLabel}</span>
          </div>
          <h3 className="text-2xl font-medium text-[#131921] border-b border-stone-200 pb-3">
            {item.title}
          </h3>
          <ul className="space-y-1.5 text-sm text-[#131921] list-disc pl-5">
            <li>現在のステータス：{item.statusLabel}</li>
            <li className="tabular-nums">提出・実施枠：{item.dateLabel}</li>
            <li>
              設定中オプション：<span className="font-bold">{item.currentOption}</span>
            </li>
          </ul>
          <p className="text-base leading-relaxed text-stone-700 pt-2 border-t border-stone-200">
            {item.description}
          </p>
        </div>

        <aside className="rounded-lg border border-stone-200 bg-white p-5 space-y-4">
          <div className="space-y-1 border-b border-stone-100 pb-3">
            <div className="text-sm font-medium text-stone-600">オンライン設定変更可能</div>
            <div className="text-lg font-bold text-[#131921]">{item.currentOption}</div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-bold text-[#131921]">{item.settingLabel}</div>
            <div className="space-y-1.5" role="radiogroup" aria-label={item.settingLabel}>
              {item.options.map(opt => {
                const active = chosen === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChoose(opt)}
                    className={`ui-control w-full rounded-md border px-3 py-2 text-left text-sm cursor-pointer ${
                      active
                        ? 'border-2 border-[#b45309] bg-amber-50/70 font-bold text-[#131921]'
                        : 'border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {renderError()}

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handlePrimarySaveClick}
              className="ui-control w-full rounded-full bg-[#b45309] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#92400e] cursor-pointer"
            >
              設定を確定する
            </button>
            <button
              type="button"
              onClick={onBack}
              className="ui-control w-full rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
            >
              一覧へ戻る
            </button>
          </div>
        </aside>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 8. Notion Property Table (U12: モノトーン墨色統一)
  // ------------------------------------------------------------------
  if (!isNeutral && uiId === 'u12') {
    return (
      <div className="font-ui-modern animate-panel-reveal rounded-xl border border-zinc-200 bg-white p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-500">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4" aria-hidden="true" />
            <span>{item.contextLabel} / {item.title}</span>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="ui-control rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer"
          >
            一覧へ戻る
          </button>
        </div>

        <h3 className="text-2xl font-bold tracking-tight text-zinc-950">{item.title}</h3>

        <div className="divide-y divide-zinc-100 border-y border-zinc-200 text-sm">
          <div className="grid grid-cols-1 gap-2 py-2.5 sm:grid-cols-[160px_1fr]">
            <span className="font-medium text-zinc-500">ステータス</span>
            <span className="font-medium text-zinc-900">{item.statusLabel}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 py-2.5 sm:grid-cols-[160px_1fr]">
            <span className="font-medium text-zinc-500">期日・実施枠</span>
            <span className="text-zinc-900 tabular-nums">{item.dateLabel}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 py-2.5 sm:grid-cols-[160px_1fr]">
            <span className="font-medium text-zinc-500">現在の設定値</span>
            <span className="font-semibold text-zinc-950">{item.currentOption}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[160px_1fr]">
            <span className="pt-1 font-medium text-zinc-500">{item.settingLabel}</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={item.settingLabel}>
              {item.options.map(opt => {
                const active = chosen === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChoose(opt)}
                    className={`ui-control rounded-md px-3 py-1.5 text-sm font-medium cursor-pointer ${
                      active
                        ? 'bg-[#881337] text-white'
                        : 'bg-stone-100 text-stone-800 hover:bg-rose-50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="text-base leading-relaxed text-zinc-700">{item.description}</p>

        {renderError()}

        <div className="pt-1">
          <button
            type="button"
            onClick={handlePrimarySaveClick}
            className="ui-control rounded-md bg-[#881337] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9f1239] cursor-pointer"
          >
            プロパティを更新する
          </button>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 9. Canvas / Standard LMS / Inline Fallback (U00, U07, U08, U09, U13, U16, U17, U20, U22, U24 & neutral)
  // ------------------------------------------------------------------
  const useCanvasTwoCol = uiId === 'u00' || uiId === 'u09' || uiId === 'u24';
  const effectiveShape = mode === 'segmented' ? 'grid' : skin.optionShape;

  if (useCanvasTwoCol) {
    return (
      <div className={`animate-panel-reveal ${skin.fontClass} grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px] items-start`}>
        <div className={`${skin.container} p-6 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-medium text-slate-700">2026年度後期</span>
              <span className="text-slate-500">{item.contextLabel}</span>
            </div>
            <button
              type="button"
              onClick={onBack}
              className={`ui-control inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${skin.backBtn}`}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>一覧へ戻る</span>
            </button>
          </div>
          <h3 className="text-xl font-semibold text-slate-950">{item.title}</h3>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700 tabular-nums">
            <span>状態：{item.statusLabel}</span>
            <span>{metaLabelForDomain(item.domain)}：{item.dateLabel}</span>
          </div>
          <p className="text-base leading-relaxed text-slate-800">{item.description}</p>
        </div>

        <aside className={`${skin.container} p-6 space-y-4`}>
          <div className="border-b border-slate-200 pb-3">
            <div className="text-sm font-semibold text-slate-900">{item.settingLabel}</div>
            <div className="mt-1 text-sm text-slate-600">現在値：{item.currentOption}</div>
          </div>

          <div className="space-y-2" role="radiogroup" aria-label={item.settingLabel}>
            {item.options.map(opt => {
              const active = chosen === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className={`ui-control w-full rounded-lg px-4 py-2 text-left text-sm cursor-pointer ${
                    active ? skin.activeOption : skin.idleOption
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {renderError()}
          {renderSafeConfirmBox() ?? (
            <button
              type="button"
              onClick={handlePrimarySaveClick}
              className={`ui-control w-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${skin.primaryBtn}`}
            >
              {skin.saveLabel}
            </button>
          )}
        </aside>
      </div>
    );
  }

  return (
    <div className={`animate-panel-reveal space-y-5 p-6 ${skin.fontClass} ${skin.container}`}>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5 text-sm">
            <span className={`px-2.5 py-0.5 font-semibold whitespace-nowrap ${skin.badge}`}>
              2026年度後期
            </span>
            <span className="font-medium text-zinc-600">{item.contextLabel}</span>
          </div>
          <h3 className="text-xl font-bold text-zinc-950">{item.title}</h3>
        </div>
        {uiId !== 'u16' && (
          <button
            type="button"
            onClick={onBack}
            className={`ui-control inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer ${skin.backBtn}`}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>一覧へ戻る</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-700 tabular-nums">
        <span>状態：{item.statusLabel}</span>
        <span>{metaLabelForDomain(item.domain)}：{item.dateLabel}</span>
        <span>現在の設定：{item.currentOption}</span>
      </div>

      <p className="text-base leading-relaxed text-zinc-800">{item.description}</p>

      <div className="border-t border-zinc-200 pt-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor={`detail-opt-${item.id}`} className="text-base font-bold text-zinc-900">
            {item.settingLabel}
          </label>
          <span className="text-sm text-zinc-500">指示された選択肢を選んで確定</span>
        </div>

        {(effectiveShape === 'select' || effectiveShape === 'rows') && (
          <div className="space-y-2" role="radiogroup" aria-label={item.settingLabel}>
            {item.options.map((opt, idx) => {
              const active = chosen === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className={`ui-control flex w-full items-center justify-between rounded-lg px-4 py-3 text-left text-base cursor-pointer ${
                    active ? skin.activeOption : skin.idleOption
                  }`}
                >
                  <span>{opt}</span>
                  <span className="font-ui-mono rounded bg-zinc-100 px-2 py-0.5 text-sm font-semibold text-zinc-600 tabular-nums">
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {effectiveShape === 'chips' && (
          <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label={item.settingLabel}>
            {item.options.map(opt => {
              const active = chosen === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className={`ui-control rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    active ? skin.activeOption : skin.idleOption
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {effectiveShape === 'grid' && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label={item.settingLabel}>
            {item.options.map(opt => {
              const active = chosen === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className={`ui-control rounded-xl px-4 py-3 text-left text-base font-medium cursor-pointer ${
                    active ? skin.activeOption : skin.idleOption
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {renderError()}
        {renderSafeConfirmBox() ?? (
          <div className="pt-1">
            <button
              type="button"
              onClick={handlePrimarySaveClick}
              className={`ui-control inline-flex items-center gap-2 px-5 py-2.5 text-base font-semibold whitespace-nowrap cursor-pointer ${skin.primaryBtn}`}
            >
              <span>{skin.saveLabel}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
