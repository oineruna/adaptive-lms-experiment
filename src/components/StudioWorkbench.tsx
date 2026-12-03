import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  FileText,
  Play,
  RotateCcw,
  Shuffle,
  SlidersHorizontal
} from 'lucide-react';
import {
  buildParticipantShareUrl,
  generateParticipantCode
} from '../core/participantUrl';
import { generateBalancedUiOrder } from '../core/sessionEngine';
import { UI_CATALOG, UI_CATALOG_MAP } from '../data/uiCatalog';
import type {
  BaselineOrderMode,
  ExperimentConfig,
  ExperimentSession,
  InstructionMode,
  TriggerMode,
  UiGroupCategory,
  UiVariantId
} from '../types/experiment';

interface StudioWorkbenchProps {
  draftConfig: ExperimentConfig;
  onUpdateConfig: (updater: (prev: ExperimentConfig) => ExperimentConfig) => void;
  savedSession: ExperimentSession | null;
  onStartExperiment: (config: ExperimentConfig) => void;
  onOpenGallery: (startUiId: UiVariantId) => void;
  onResumeSession: () => void;
  onDiscardSaved: () => void;
}

// 4×4×4 均等12種（軸C 予測系なし）：左ナビ/分割4種・上部タブ4種・独立/視覚/安全4種
const MAIN_12_SET: UiVariantId[] = [
  'u00',
  'u05',
  'u16',
  'u28',
  'u01',
  'u02',
  'u06',
  'u30',
  'u15',
  'u19',
  'u20',
  'u26'
];

// 3×3×3 均等9種（短縮版）：左ナビ3種・上部タブ3種・独立/視覚/安全3種
const BALANCED_9_SET: UiVariantId[] = [
  'u00',
  'u05',
  'u28',
  'u01',
  'u06',
  'u30',
  'u15',
  'u20',
  'u26'
];

const CORE_8_SKELETONS: UiVariantId[] = [
  'u00',
  'u01',
  'u02',
  'u03',
  'u04',
  'u05',
  'u16',
  'u19'
];

const ACCURACY_SAFE_6_SET: UiVariantId[] = [
  'u00',
  'u06',
  'u09',
  'u15',
  'u20',
  'u22'
];

const INTERVENTION_9_SET: UiVariantId[] = [
  'u00',
  'u08',
  'u09',
  'u11',
  'u12',
  'u13',
  'u17',
  'u24',
  'u25'
];

const LOW_BIAS_8_SET: UiVariantId[] = [
  'u00',
  'u09',
  'u24',
  'u11',
  'u13',
  'u19',
  'u25',
  'u26'
];

const BIPOLAR_10_SET: UiVariantId[] = [
  'u00',
  'u15',
  'u26',
  'u27',
  'u28',
  'u29',
  'u06',
  'u20',
  'u30',
  'u09'
];

const PURE_A_9_SET: UiVariantId[] = [
  'u00',
  'u15',
  'u26',
  'u27',
  'u28',
  'u29',
  'u06',
  'u20',
  'u30'
];

const CATEGORIES: UiGroupCategory[] = [
  '基準モデル',
  'ナビ・構造転換',
  '時間・空間再編',
  '密度・操作部品',
  '探索・単一集中',
  '強調・順序・介入'
];

const UiSilhouettePreview: React.FC<{ uiId: UiVariantId; accentHex: string }> = ({
  uiId,
  accentHex
}) => {
  switch (uiId) {
    case 'u00':
    case 'u09':
    case 'u24':
      return (
        <div className="relative flex h-16 w-full overflow-hidden rounded-lg border border-zinc-200 bg-white">
          <div className="w-6 bg-slate-800 p-1 space-y-1">
            <div className="h-1.5 rounded-sm bg-[#1d4ed8]" />
            <div className="h-1 rounded-sm bg-slate-500" />
            <div className="h-1 rounded-sm bg-slate-500" />
          </div>
          <div className="flex-1 grid grid-cols-2 gap-1 p-1.5 bg-[#f6f6f5]">
            <div
              className="rounded border border-zinc-300 bg-white p-0.5"
              style={
                uiId === 'u09'
                  ? { backgroundColor: '#e0f2fe', borderColor: '#0369a1' }
                  : uiId === 'u24'
                    ? { borderColor: '#18181b', borderWidth: '2px' }
                    : undefined
              }
            >
              {uiId === 'u09' && <div className="h-1 w-6 rounded-sm bg-[#0369a1]" />}
            </div>
            <div className={`rounded border border-zinc-200 bg-white ${uiId === 'u24' ? 'opacity-40' : ''}`} />
            <div className={`rounded border border-zinc-200 bg-white ${uiId === 'u24' ? 'opacity-40' : ''}`} />
            <div className={`rounded border border-zinc-200 bg-white ${uiId === 'u24' ? 'opacity-40' : ''}`} />
          </div>
        </div>
      );
    case 'u01':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white">
          <div className="h-3.5 w-full" style={{ backgroundColor: accentHex }} />
          <div className="flex-1 px-4 py-1.5 space-y-1">
            <div className="h-2 w-full rounded bg-zinc-200" />
            <div className="h-2 w-full rounded bg-zinc-100" />
            <div className="h-2 w-full rounded bg-zinc-100" />
          </div>
        </div>
      );
    case 'u02':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-zinc-200 bg-slate-100">
          <div className="h-3 bg-sky-900" />
          <div className="grid flex-1 grid-cols-3 gap-1 p-1.5">
            <div className="rounded bg-slate-200 p-0.5 space-y-0.5">
              <div className="h-2 bg-white rounded-sm" />
            </div>
            <div className="rounded bg-slate-200 p-0.5 space-y-0.5">
              <div className="h-2 bg-white rounded-sm" />
              <div className="h-2 bg-white rounded-sm" />
            </div>
            <div className="rounded bg-slate-200 p-0.5 space-y-0.5">
              <div className="h-2 bg-white rounded-sm" />
            </div>
          </div>
        </div>
      );
    case 'u03':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white">
          <div className="h-3 border-b border-zinc-200 bg-[#f8f9fa]" />
          <div className="flex-1 divide-y divide-zinc-100 px-2 py-0.5">
            <div className="flex items-center gap-2 h-3.5">
              <div className="w-7 h-1.5 rounded bg-zinc-300" />
              <div className="h-2 w-2 rounded-full bg-[#1a73e8]" />
              <div className="flex-1 h-2 rounded bg-[#e8f0fe]" />
            </div>
            <div className="flex items-center gap-2 h-3.5">
              <div className="w-7 h-1.5 rounded bg-zinc-200" />
              <div className="h-2 w-2 rounded-full bg-[#4285f4]" />
              <div className="flex-1 h-2 rounded bg-[#e8f0fe]" />
            </div>
            <div className="flex items-center gap-2 h-3.5">
              <div className="w-7 h-1.5 rounded bg-zinc-200" />
              <div className="h-2 w-2 rounded-full bg-zinc-400" />
              <div className="flex-1 h-2 rounded bg-zinc-100" />
            </div>
          </div>
        </div>
      );
    case 'u04':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-[#d0d7de] bg-white">
          <div className="h-3 border-b border-[#d0d7de] bg-[#f6f8fa]" />
          <div className="flex-1 divide-y divide-[#d0d7de] px-2.5">
            <div className="flex items-center gap-1.5 py-1">
              <span className="h-2 w-2 rounded-full bg-[#1a7f37]" />
              <div className="h-2 w-24 rounded-sm bg-zinc-300" />
            </div>
            <div className="flex items-center gap-1.5 py-1">
              <span className="h-2 w-2 rounded-full bg-[#1a7f37]" />
              <div className="h-2 w-20 rounded-sm bg-zinc-200" />
            </div>
          </div>
        </div>
      );
    case 'u05':
      return (
        <div className="flex h-16 w-full overflow-hidden rounded-lg border border-zinc-200 bg-white">
          <div className="w-3.5 bg-[#004578]" />
          <div className="w-9 border-r border-zinc-200 bg-[#faf9f8] p-1 space-y-1">
            <div className="h-2 bg-[#eff6fc] border border-[#0f6cbd]/40" />
            <div className="h-2 bg-zinc-200" />
          </div>
          <div className="flex-1 p-1.5 space-y-1">
            <div className="h-2 w-2/3 bg-zinc-300" />
            <div className="h-5 rounded bg-zinc-100" />
          </div>
        </div>
      );
    case 'u06':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white">
          <div className="h-3 bg-slate-900" />
          <div className="flex-1 p-1.5 space-y-1">
            <div className="h-2 w-full bg-zinc-200" />
            <div className="h-2 w-full bg-zinc-100" />
            <div className="h-2 w-full bg-zinc-200" />
          </div>
        </div>
      );
    case 'u07':
      return (
        <div className="flex h-16 w-full items-center justify-center rounded-lg border border-zinc-200 bg-[#e7e5e0] p-2">
          <div className="h-11 w-full rounded-md border border-zinc-300 bg-white p-1 space-y-1">
            <div className="h-2.5 border-b border-zinc-200 bg-zinc-50" />
            <div className="grid grid-cols-2 gap-1 h-5">
              <div className="bg-zinc-200 rounded-sm" />
              <div className="bg-zinc-100 rounded-sm" />
            </div>
          </div>
        </div>
      );
    case 'u08':
      return (
        <div className="flex h-16 w-full items-center justify-center rounded-lg border border-zinc-200 bg-green-50/50 p-2">
          <div className="h-10 w-3/5 rounded-md border border-green-700 bg-white p-1.5 flex flex-col justify-between">
            <div className="h-2 w-3/4 bg-zinc-300 rounded-full" />
            <div className="h-2.5 w-1/2 rounded-full bg-green-700" />
          </div>
        </div>
      );
    case 'u11':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white p-1.5 space-y-1">
          <div className="h-3.5 rounded border border-amber-300 bg-amber-50" />
          <div className="grid flex-1 grid-cols-3 gap-1">
            <div className="rounded bg-zinc-100 border border-zinc-200" />
            <div className="rounded bg-zinc-100 border border-zinc-200" />
            <div className="rounded bg-zinc-100 border border-zinc-200" />
          </div>
        </div>
      );
    case 'u12':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-zinc-200 bg-[#f6f6f5] p-1.5 space-y-1">
          <div className="h-2 border-b border-zinc-200" />
          <div className="grid flex-1 grid-cols-12 gap-1">
            <div className="col-span-7 rounded border border-zinc-300 border-t-2 border-t-zinc-900 bg-white" />
            <div className="col-span-5 space-y-1">
              <div className="h-2 bg-white border border-zinc-200 rounded-sm" />
              <div className="h-2 bg-white border border-zinc-200 rounded-sm" />
            </div>
          </div>
        </div>
      );
    case 'u13':
      return (
        <div className="flex h-16 w-full flex-col justify-between rounded-lg border border-zinc-200 bg-[#f6f8fc] p-1.5">
          <div className="h-6 rounded border-2 border-[#0b57d0] bg-white" />
          <div className="h-4 rounded border border-zinc-200 bg-zinc-200/80" />
        </div>
      );
    case 'u15':
      return (
        <div className="flex h-16 w-full flex-col justify-center gap-1 rounded-none border-2 border-slate-900 bg-white px-2.5 py-1.5">
          <div className="h-2.5 border-b border-slate-900 bg-amber-100" />
          <div className="h-2.5 border-b border-slate-300 bg-slate-100" />
          <div className="h-2.5 bg-slate-100" />
        </div>
      );
    case 'u16':
      return (
        <div className="grid h-16 w-full grid-cols-3 gap-1 overflow-hidden rounded-lg border border-zinc-200 bg-white p-1.5">
          <div className="rounded bg-slate-100 p-1 space-y-1">
            <div className="h-2 rounded-sm bg-[#0061e0]" />
            <div className="h-2 rounded-sm bg-slate-300" />
          </div>
          <div className="rounded bg-slate-50 p-1 space-y-1">
            <div className="h-2 rounded-sm bg-[#0061e0]" />
            <div className="h-2 rounded-sm bg-slate-200" />
          </div>
          <div className="rounded border border-zinc-200 bg-white p-1" />
        </div>
      );
    case 'u17':
      return (
        <div className="flex h-16 w-full flex-col justify-center gap-1.5 rounded-lg border border-zinc-200 bg-[#f5f7f8] p-2">
          <div className="ml-auto h-3 w-2/5 rounded-full bg-slate-300" />
          <div className="h-6 w-4/5 rounded-lg border border-slate-300 bg-white p-1 flex items-center gap-1">
            <div className="h-3 w-3 rounded-full bg-teal-700" />
            <div className="h-2 flex-1 rounded-full bg-slate-200" />
          </div>
        </div>
      );
    case 'u19':
      return (
        <div className="flex h-16 w-full flex-col justify-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5">
          <div className="h-2 border-b border-zinc-200" />
          <div className="h-6 rounded bg-zinc-100 border border-zinc-400 p-1 flex items-center gap-1">
            <div className="h-2 w-8 rounded-sm bg-zinc-900" />
            <div className="h-2 w-8 rounded-sm bg-white border border-zinc-300" />
          </div>
          <div className="h-2 border-b border-zinc-200" />
        </div>
      );
    case 'u20':
      return (
        <div className="flex h-16 w-full flex-col justify-between rounded-lg border border-zinc-200 bg-white p-1.5">
          <div className="flex items-center gap-1">
            <div className="h-2 w-8 rounded bg-zinc-900" />
            <div className="h-2 w-8 rounded bg-zinc-200" />
            <div className="h-2 w-8 rounded bg-zinc-200" />
          </div>
          <div className="grid grid-cols-2 gap-1 h-7">
            <div className="rounded border border-zinc-300 bg-zinc-50" />
            <div className="rounded border-2 border-zinc-900 bg-zinc-100" />
          </div>
        </div>
      );
    case 'u22':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white p-1.5 space-y-1">
          <div className="flex gap-1">
            <div className="h-2.5 w-10 rounded bg-zinc-900" />
            <div className="h-2.5 w-10 rounded bg-zinc-200" />
            <div className="h-2.5 w-10 rounded bg-zinc-200" />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1">
            <div className="rounded bg-zinc-100" />
            <div className="rounded bg-zinc-100" />
            <div className="rounded bg-zinc-100" />
          </div>
        </div>
      );
    case 'u25':
      return (
        <div className="flex h-16 w-full flex-col justify-between rounded-lg border border-zinc-200 bg-[#f6f6f5] p-1.5 space-y-1">
          <div className="grid flex-1 grid-cols-[1.2fr_1fr] gap-1.5 rounded border-2 border-zinc-900 bg-white p-1">
            <div className="space-y-1">
              <div className="h-2 w-12 rounded-sm bg-zinc-900" />
              <div className="h-2 w-16 rounded-sm bg-zinc-200" />
            </div>
            <div className="space-y-1">
              <div className="h-2 rounded-sm bg-zinc-100 border border-zinc-400" />
              <div className="h-2 rounded-sm bg-zinc-900" />
            </div>
          </div>
          <div className="h-3 rounded border border-zinc-300 bg-white flex items-center gap-1 px-1">
            <div className="h-1 flex-1 bg-zinc-200" />
            <div className="h-1 flex-1 bg-zinc-200" />
          </div>
        </div>
      );
    case 'u26':
      return (
        <div className="flex h-16 w-full flex-col justify-between rounded-lg border border-sky-200/80 bg-gradient-to-br from-sky-100 via-teal-50 to-slate-100 p-1.5 space-y-1">
          <div className="h-3 rounded-md border border-white/90 bg-white/65 px-1 flex items-center gap-1">
            <div className="h-1.5 w-4 rounded-sm bg-sky-900/80" />
            <div className="h-1.5 w-4 rounded-sm bg-slate-400/50" />
            <div className="h-1.5 w-4 rounded-sm bg-slate-400/50" />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-1">
            <div className="rounded-md border border-white/90 bg-white/60" />
            <div className="rounded-md border border-white/90 bg-white/60" />
          </div>
        </div>
      );
    case 'u27':
      return (
        <div className="flex h-16 w-full flex-col justify-between border-2 border-[#111111] bg-[#fdf6e3] p-1.5 space-y-1">
          <div className="flex gap-1">
            <div className="h-2.5 w-7 border border-[#111111] bg-[#facc15]" />
            <div className="h-2.5 w-6 border border-[#111111] bg-white" />
            <div className="h-2.5 w-5 border border-[#111111] bg-[#e11d48] ml-auto" />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1">
            <div className="border border-[#111111] bg-white shadow-[2px_2px_0_#111111]" />
            <div className="border border-[#111111] bg-white shadow-[2px_2px_0_#111111]" />
            <div className="border border-[#111111] bg-white shadow-[2px_2px_0_#111111]" />
          </div>
        </div>
      );
    case 'u28':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-[#30363d] bg-[#0d1117] p-1.5 space-y-1">
          <div className="h-2.5 rounded-sm bg-[#161b22] border border-[#30363d] px-1 flex items-center gap-1">
            <div className="h-1.5 w-5 rounded-sm bg-[#1f6feb]" />
            <div className="h-1.5 w-4 rounded-sm bg-[#30363d]" />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-1">
            <div className="rounded-sm border border-[#30363d] bg-[#161b22] p-1 space-y-1">
              <div className="h-1.5 w-full bg-[#1f6feb]/50" />
              <div className="h-1.5 w-3/4 bg-[#30363d]" />
            </div>
            <div className="rounded-sm border border-[#30363d] bg-[#161b22] p-1 flex flex-col justify-between">
              <div className="h-1.5 w-2/3 bg-[#8b949e]/60" />
              <div className="h-2 w-full rounded-sm bg-[#238636]" />
            </div>
          </div>
        </div>
      );
    case 'u29':
      return (
        <div className="flex h-16 w-full flex-col justify-between rounded-lg bg-[#e8edf3] p-1.5 space-y-1">
          <div className="h-3 rounded-md bg-[#e8edf3] shadow-[2px_2px_4px_#c5cdd8,-2px_-2px_4px_#ffffff] px-1 flex items-center gap-1">
            <div className="h-1.5 w-5 rounded-sm bg-[#1d4ed8]/80" />
            <div className="h-1.5 w-4 rounded-sm bg-slate-400/50" />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-1.5">
            <div className="rounded-md bg-[#e8edf3] shadow-[2px_2px_4px_#c5cdd8,-2px_-2px_4px_#ffffff]" />
            <div className="rounded-md bg-[#e3e9f0] shadow-[inset_2px_2px_4px_#c5cdd8,inset_-2px_-2px_4px_#ffffff]" />
          </div>
        </div>
      );
    case 'u30':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-zinc-200 bg-[#f4f7f8]">
          <div className="h-3 bg-[#0f4c5c]" />
          <div className="flex flex-1">
            <div className="flex-1 p-1.5 space-y-1">
              <div className="h-2 w-full rounded-sm bg-[#e6f2f5] border-l-2 border-[#0f4c5c]" />
              <div className="h-2 w-full rounded-sm bg-white" />
              <div className="h-2 w-full rounded-sm bg-white" />
            </div>
            <div className="w-12 border-l border-slate-300 bg-white p-1 space-y-1">
              <div className="h-2 w-full bg-slate-200" />
              <div className="h-3 w-full rounded-sm bg-[#0f4c5c]" />
            </div>
          </div>
        </div>
      );
    case 'u31':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-zinc-200 bg-[#f5f7fb] p-1.5 space-y-1">
          <div className="grid flex-1 grid-cols-2 gap-1">
            <div className="flex overflow-hidden rounded border border-slate-200 bg-white">
              <div className="w-5 bg-[#eff6ff] border-r border-slate-200 flex items-center justify-center">
                <div className="h-2 w-3 rounded-sm bg-[#1d4ed8]" />
              </div>
              <div className="flex-1 p-1 space-y-1">
                <div className="h-1.5 w-3/4 bg-slate-300" />
                <div className="h-1 w-1/2 bg-slate-200" />
              </div>
            </div>
            <div className="flex overflow-hidden rounded border border-slate-200 bg-white">
              <div className="w-5 bg-[#eff6ff] border-r border-slate-200 flex items-center justify-center">
                <div className="h-2 w-3 rounded-sm bg-[#1d4ed8]" />
              </div>
              <div className="flex-1 p-1 space-y-1">
                <div className="h-1.5 w-3/4 bg-slate-300" />
                <div className="h-1 w-1/2 bg-slate-200" />
              </div>
            </div>
          </div>
        </div>
      );
  }
};

export const StudioWorkbench: React.FC<StudioWorkbenchProps> = ({
  draftConfig,
  onUpdateConfig,
  savedSession,
  onStartExperiment,
  onOpenGallery,
  onResumeSession,
  onDiscardSaved
}) => {
  const [categoryFilter, setCategoryFilter] = useState<UiGroupCategory | 'すべて'>('すべて');
  const [copiedUrlNotice, setCopiedUrlNotice] = useState<boolean>(false);

  const handleCopyParticipantUrl = () => {
    const shareUrl = buildParticipantShareUrl(generateParticipantCode());
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedUrlNotice(true);
    window.setTimeout(() => setCopiedUrlNotice(false), 2200);
  };

  const {
    participantId,
    trialsPerBlock,
    practiceCount,
    includeMissTrials,
    triggerMode,
    instructionMode = 'accuracy-priority',
    baselineOrderMode = 'balanced-random',
    enabledUiIds
  } = draftConfig;

  const previewOrder = useMemo(
    () => generateBalancedUiOrder(enabledUiIds, participantId || 'P01', baselineOrderMode),
    [enabledUiIds, participantId, baselineOrderMode]
  );

  const stepParticipant = (delta: number) => {
    const num = Number.parseInt(participantId.replace(/\D/g, ''), 10) || 1;
    const next = Math.max(1, Math.min(99, num + delta));
    const formatted = `P${String(next).padStart(2, '0')}`;
    onUpdateConfig(prev => ({ ...prev, participantId: formatted }));
  };

  const toggleUi = (uiId: UiVariantId) => {
    onUpdateConfig(prev => ({
      ...prev,
      enabledUiIds: prev.enabledUiIds.includes(uiId)
        ? prev.enabledUiIds.filter(x => x !== uiId)
        : [...prev.enabledUiIds, uiId]
    }));
  };

  const applyPreset = (ids: UiVariantId[]) => {
    onUpdateConfig(prev => ({ ...prev, enabledUiIds: ids }));
  };

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (enabledUiIds.length === 0) return;
    onStartExperiment({
      ...draftConfig,
      instructionMode,
      baselineOrderMode,
      participantId: participantId.trim() || 'P01'
    });
  };

  const visibleCatalog =
    categoryFilter === 'すべて'
      ? UI_CATALOG
      : UI_CATALOG.filter(u => u.category === categoryFilter);

  const totalTrials = practiceCount + enabledUiIds.length * trialsPerBlock;
  const estMinutes = Math.max(2, Math.round(totalTrials * 0.45 + enabledUiIds.length * 0.7));

  return (
    <div className="animate-stage-enter min-h-screen bg-[#f4f6f9] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-6 py-4 shadow-xs">
        <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1d4ed8]">
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>研究用実験コンソール（担当者設定画面）</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-950">
              学習ポータル画面の操作性・見やすさ評価実験コンソール
            </h1>
            <p className="text-sm text-slate-600">
              {UI_CATALOG.length}種の画面構造から実験条件を選定します（実験中は <code className="font-ui-mono rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">C</code> で1問スキップ，<code className="font-ui-mono rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">Shift+C</code> でブロック／評価スキップが使えます）．
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyParticipantUrl}
              className="ui-control inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50/80 px-3.5 py-2 text-sm font-semibold text-[#1d4ed8] hover:bg-blue-100/80 whitespace-nowrap cursor-pointer"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>{copiedUrlNotice ? '被験者URLをコピーしました' : '被験者用ランダムURLをコピー'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenGallery(enabledUiIds[0] ?? 'u00')}
              className="ui-control inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-[#1d4ed8] whitespace-nowrap cursor-pointer"
            >
              <Eye className="h-4 w-4 text-slate-700" aria-hidden="true" />
              <span>全{UI_CATALOG.length}種UIギャラリー</span>
            </button>
            <button
              type="button"
              disabled={enabledUiIds.length === 0}
              onClick={handleLaunch}
              className="ui-control inline-flex items-center gap-2 rounded-lg bg-[#1d4ed8] px-5 py-2 text-sm font-bold text-white hover:bg-[#1e40af] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>実験開始（{enabledUiIds.length}種・{totalTrials}試行）</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 py-6 space-y-6">
        {savedSession && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-white px-5 py-3.5 text-sm shadow-sm">
            <span className="font-bold text-slate-900 tabular-nums">
              中断済みセッションあり（識別子 {savedSession.config.participantId} ／{' '}
              {savedSession.currentTrialIndex} / {savedSession.plannedTrials.length} 試行）
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onResumeSession}
                className="ui-control rounded-lg bg-[#1d4ed8] px-4 py-1.5 font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
              >
                途中から再開
              </button>
              <button
                type="button"
                onClick={onDiscardSaved}
                className="ui-control inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>破棄</span>
              </button>
            </div>
          </div>
        )}

        <section
          aria-label="実験パラメータ設定"
          className="grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          <div className="lg:col-span-5 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h2 className="text-sm font-bold text-slate-950">被験者・ブロック基本構成</h2>
              <span className="text-sm font-semibold text-[#1d4ed8] tabular-nums">
                想定所要：約 {estMinutes} 分
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">URL識別子</span>
                <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    aria-label="前の番号"
                    onClick={() => stepParticipant(-1)}
                    className="ui-control rounded-md p-1.5 text-slate-700 hover:bg-white cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <input
                    type="text"
                    aria-label="参加者識別子入力"
                    value={participantId}
                    onChange={e =>
                      onUpdateConfig(prev => ({ ...prev, participantId: e.target.value }))
                    }
                    className="font-ui-mono w-20 bg-transparent text-center text-sm font-bold text-slate-950 focus:outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    aria-label="次の番号"
                    onClick={() => stepParticipant(1)}
                    className="ui-control rounded-md p-1.5 text-slate-700 hover:bg-white cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  title="ランダムな6文字コードを生成"
                  onClick={() =>
                    onUpdateConfig(prev => ({
                      ...prev,
                      participantId: generateParticipantCode()
                    }))
                  }
                  className="ui-control inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:border-[#1d4ed8] hover:text-[#1d4ed8] whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>乱数</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">試行／UI</span>
                <div className="inline-flex rounded-lg bg-slate-100 p-1 tabular-nums">
                  {[2, 3, 4].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        onUpdateConfig(prev => ({ ...prev, trialsPerBlock: val }))
                      }
                      className={`ui-control rounded-md px-3 py-1 text-sm whitespace-nowrap cursor-pointer ${
                        trialsPerBlock === val
                          ? 'bg-[#1d4ed8] text-white font-semibold shadow-xs'
                          : 'text-slate-600 font-medium hover:text-slate-950'
                      }`}
                    >
                      {val}回
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">練習（U00）</span>
                <div className="inline-flex rounded-lg bg-slate-100 p-1 tabular-nums">
                  {[
                    { v: 0, l: 'なし' },
                    { v: 1, l: '1回' },
                    { v: 2, l: '2回' }
                  ].map(item => (
                    <button
                      key={item.v}
                      type="button"
                      onClick={() =>
                        onUpdateConfig(prev => ({ ...prev, practiceCount: item.v }))
                      }
                      className={`ui-control rounded-md px-3 py-1 text-sm whitespace-nowrap cursor-pointer ${
                        practiceCount === item.v
                          ? 'bg-[#1d4ed8] text-white font-semibold shadow-xs'
                          : 'text-slate-600 font-medium hover:text-slate-950'
                      }`}
                    >
                      {item.l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">U00順</span>
                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  {[
                    { id: 'balanced-random' as BaselineOrderMode, label: '順序循環（推奨）' },
                    { id: 'fixed-first' as BaselineOrderMode, label: '先頭固定' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdateConfig(prev => ({ ...prev, baselineOrderMode: opt.id }))
                      }
                      className={`ui-control rounded-md px-3 py-1 text-sm whitespace-nowrap cursor-pointer ${
                        baselineOrderMode === opt.id
                          ? 'bg-[#1d4ed8] text-white font-semibold shadow-xs'
                          : 'text-slate-600 font-medium hover:text-slate-950'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h2 className="text-sm font-bold text-slate-950">実験介入条件（トリガー・教示方針）</h2>
              <button
                type="button"
                role="switch"
                aria-checked={includeMissTrials}
                onClick={() =>
                  onUpdateConfig(prev => ({
                    ...prev,
                    includeMissTrials: !prev.includeMissTrials
                  }))
                }
                className={`ui-control inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                  includeMissTrials
                    ? 'border-[#1d4ed8] bg-blue-50 text-[#1d4ed8]'
                    : 'border-slate-300 bg-white text-slate-600'
                }`}
              >
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    includeMissTrials ? 'bg-[#1d4ed8]' : 'bg-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>Z案：推薦外れ(Miss)混在 {includeMissTrials ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2 space-y-1.5">
                <span className="block text-sm font-semibold text-slate-700">トリガー方式</span>
                <div className="inline-flex w-full rounded-lg bg-slate-100 p-1">
                  {[
                    { id: 'static' as TriggerMode, label: '静的固定（1問目から別UI）' },
                    { id: 'history-triggered' as TriggerMode, label: '試行1基準→2問目切替' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdateConfig(prev => ({ ...prev, triggerMode: opt.id }))
                      }
                      className={`ui-control flex-1 rounded-md px-3 py-1.5 text-sm whitespace-nowrap cursor-pointer ${
                        triggerMode === opt.id
                          ? 'bg-[#1d4ed8] text-white font-semibold shadow-xs'
                          : 'text-slate-600 font-medium hover:text-slate-950'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <span className="block text-sm font-semibold text-slate-700">
                  課題教示方針（誤操作防止と主客乖離の引き出し方）
                </span>
                <div className="inline-flex flex-wrap w-full rounded-lg bg-slate-100 p-1 gap-1">
                  {[
                    {
                      id: 'accuracy-priority' as InstructionMode,
                      label: '誤操作防止・正確性重視（「確認してから保存」教示・推奨）'
                    },
                    {
                      id: 'standard-pace' as InstructionMode,
                      label: '標準（マイペース教示）'
                    }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdateConfig(prev => ({ ...prev, instructionMode: opt.id }))
                      }
                      className={`ui-control flex-1 rounded-md px-4 py-1.5 text-sm whitespace-nowrap cursor-pointer ${
                        instructionMode === opt.id
                          ? 'bg-[#1d4ed8] text-white font-semibold shadow-xs'
                          : 'text-slate-600 font-medium hover:text-slate-950'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#1d4ed8]" aria-hidden="true" />
            <span className="text-sm font-bold text-slate-800">プリセット：</span>
            <button
              type="button"
              onClick={() => applyPreset(MAIN_12_SET)}
              className="ui-control rounded-lg border border-[#1d4ed8] bg-[#1d4ed8] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
            >
              4×4×4 均等12種（本実験用）
            </button>
            <button
              type="button"
              onClick={() => applyPreset(BALANCED_9_SET)}
              className="ui-control rounded-lg border border-blue-300 bg-blue-50 px-3.5 py-1.5 text-sm font-semibold text-[#1d4ed8] hover:bg-blue-100 whitespace-nowrap cursor-pointer"
            >
              3×3×3 均等9種
            </button>
            <button
              type="button"
              onClick={() => applyPreset(PURE_A_9_SET)}
              className="ui-control rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 hover:border-[#1d4ed8] whitespace-nowrap cursor-pointer"
            >
              純粋A群9種（新UI込）
            </button>
            <button
              type="button"
              onClick={() => applyPreset(BIPOLAR_10_SET)}
              className="ui-control rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 hover:border-[#1d4ed8] whitespace-nowrap cursor-pointer"
            >
              対極10種（新UI込・U31除く）
            </button>
            <button
              type="button"
              onClick={() => applyPreset(LOW_BIAS_8_SET)}
              className="ui-control rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 hover:border-[#1d4ed8] whitespace-nowrap cursor-pointer"
            >
              低バイアス8種
            </button>
            <button
              type="button"
              onClick={() => applyPreset(UI_CATALOG.map(u => u.id))}
              className="ui-control rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 hover:border-[#1d4ed8] whitespace-nowrap cursor-pointer"
            >
              全{UI_CATALOG.length}種
            </button>
            <button
              type="button"
              onClick={() => applyPreset(CORE_8_SKELETONS)}
              className="ui-control rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 hover:border-[#1d4ed8] whitespace-nowrap cursor-pointer"
            >
              基本骨格8系統
            </button>
            <button
              type="button"
              onClick={() => applyPreset(ACCURACY_SAFE_6_SET)}
              className="ui-control rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 hover:border-[#1d4ed8] whitespace-nowrap cursor-pointer"
            >
              正確性・慎重検証6系統
            </button>
            <button
              type="button"
              onClick={() => applyPreset(INTERVENTION_9_SET)}
              className="ui-control rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 hover:border-[#1d4ed8] whitespace-nowrap cursor-pointer"
            >
              強調・介入9系統
            </button>
            <button
              type="button"
              onClick={() => applyPreset([])}
              className="ui-control rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              全解除
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['すべて', ...CATEGORIES] as const).map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`ui-control rounded-lg px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#1d4ed8] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#1d4ed8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {enabledUiIds.length === 0 && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-900">
            少なくとも1つ以上のUIパターンを選択してください．
          </div>
        )}

        {enabledUiIds.length > 12 && (
          <div className="rounded-xl border border-amber-300 bg-amber-50/80 px-5 py-3 text-sm font-medium text-amber-950">
            現在 {enabledUiIds.length} 条件を選択中です（ギャラリー比較には全選択のまま利用できますが，本番被験者実験では疲労バイアス抑制のため 12 条件以内への絞り込みを推奨します）．
          </div>
        )}

        {enabledUiIds.length === 12 && (
          <div className="rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-medium text-slate-700">
            現在 12 条件を選択中です（全{UI_CATALOG.length}種からいつでも入替可能・5領域均等ローテーション＆3課題型均等配置）．
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {visibleCatalog.map(spec => {
            const selected = enabledUiIds.includes(spec.id);
            return (
              <article
                key={spec.id}
                className={`ui-control flex flex-col justify-between rounded-2xl border p-4 space-y-3 bg-white shadow-xs ${
                  selected
                    ? 'border-[#1d4ed8] ring-1 ring-blue-600/20'
                    : 'border-slate-200 opacity-75 hover:opacity-100'
                }`}
              >
                <div className="space-y-3">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleUi(spec.id)}
                      className="mt-1 h-4 w-4 accent-[#1d4ed8] cursor-pointer"
                    />
                    <div>
                      <div className="text-base font-bold text-slate-950">{spec.name}</div>
                      <div className="text-sm font-medium text-slate-600">
                        {spec.brandTitle} ／ {spec.referenceModel}
                      </div>
                    </div>
                  </label>

                  <UiSilhouettePreview uiId={spec.id} accentHex={spec.accentHex} />

                  <p className="text-sm leading-snug text-slate-800">{spec.summary}</p>
                  <p className="text-sm leading-snug text-slate-600">仮説：{spec.rationale}</p>
                  <div className="rounded-xl border border-slate-200 bg-[#fafbfc] px-3 py-2 text-sm leading-snug text-slate-700">
                    <span className="font-semibold text-slate-900">採用・刷新理由：</span>
                    {spec.addedReason}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-sm">
                  <span className="rounded-md bg-blue-50 px-2.5 py-0.5 font-medium text-[#1d4ed8] whitespace-nowrap">
                    {spec.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenGallery(spec.id)}
                    className="ui-control rounded-lg px-3 py-1 font-semibold text-[#1d4ed8] hover:bg-blue-50 whitespace-nowrap cursor-pointer"
                  >
                    実画面を見る
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <section className="rounded-2xl border border-slate-300 bg-white px-5 py-4 shadow-sm space-y-2">
          <div className="text-sm font-bold text-slate-950">
            識別子 {participantId || 'AUTO'} の体験順序プレビュー（選択中 {previewOrder.length} 条件）
          </div>
          <div className="flex flex-wrap gap-2 text-sm tabular-nums">
            {previewOrder.length === 0 ? (
              <span className="text-slate-500">UIが選択されていません．</span>
            ) : (
              previewOrder.map((id, idx) => (
                <span
                  key={id}
                  className="rounded-lg border border-slate-200 bg-[#fafbfc] px-3 py-1 font-medium text-slate-800 whitespace-nowrap"
                >
                  {idx + 1}. {UI_CATALOG_MAP[id].shortLabel}（{id.toUpperCase()}）
                </span>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
