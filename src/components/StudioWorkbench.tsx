import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Play,
  RotateCcw,
  Shuffle
} from 'lucide-react';
import {
  buildParticipantShareUrl,
  generateParticipantCode
} from '../core/participantUrl';
import { generateBalancedUiOrder } from '../core/sessionEngine';
import {
  ACTIVE_EXPERIMENT_CATALOG,
  ACTIVE_EXPERIMENT_UI_IDS,
  UI_CATALOG,
  UI_CATALOG_MAP
} from '../data/uiCatalog';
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

type CatalogScope = 'active' | 'all';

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
    case 'u32':
      return (
        <div className="flex h-16 w-full flex-col justify-between overflow-hidden rounded-lg border border-[#b7dfc2] bg-[#f4faf6] p-1.5">
          <div className="flex gap-1.5">
            <div className="h-2 flex-1 rounded-full bg-[#137333]" />
            <div className="h-2 flex-1 rounded-full bg-[#e6f4ea]" />
            <div className="h-2 flex-1 rounded-full bg-[#eef6f0]" />
          </div>
          <div className="grid grid-cols-2 gap-1.5 flex-1 mt-1.5">
            <div className="rounded-md border border-[#b7dfc2] bg-white" />
            <div className="rounded-md border border-[#b7dfc2] bg-white" />
          </div>
        </div>
      );
    case 'u33':
      return (
        <div className="flex h-16 w-full flex-col justify-between rounded-lg bg-[#e8edf3] p-1.5">
          <div className="h-2.5 rounded-md bg-[#e8edf3] shadow-[2px_2px_4px_#c5cdd8,-2px_-2px_4px_#ffffff]" />
          <div className="grid grid-cols-2 gap-1.5 flex-1 mt-1.5">
            <div className="rounded-md bg-[#e8edf3] shadow-[2px_2px_4px_#c5cdd8,-2px_-2px_4px_#ffffff]" />
            <div className="rounded-md bg-[#dce7f7] shadow-[inset_2px_2px_4px_#b9c7da,inset_-2px_-2px_4px_#ffffff]" />
          </div>
        </div>
      );
    case 'u34':
      return (
        <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-amber-200 bg-[#fdf8f3]">
          <div className="h-3 bg-[#131921] border-b border-[#d97706]" />
          <div className="flex-1 p-1.5 space-y-1">
            <div className="h-2 rounded-xs border border-amber-200 bg-white" />
            <div className="flex items-center justify-between rounded-xs border border-[#b45309] bg-[#fffaf2] px-1.5 py-1">
              <div className="h-2 w-12 rounded-xs bg-amber-200" />
              <div className="h-2.5 w-6 rounded-xs bg-[#c2410c]" />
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
  const [catalogScope, setCatalogScope] = useState<CatalogScope>('all');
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

  const scopedCatalog = catalogScope === 'all' ? UI_CATALOG : ACTIVE_EXPERIMENT_CATALOG;
  const scopedCategories: UiGroupCategory[] = Array.from(
    new Set(scopedCatalog.map(u => u.category))
  );
  const visibleCatalog =
    categoryFilter === 'すべて'
      ? scopedCatalog
      : scopedCatalog.filter(u => u.category === categoryFilter);

  const totalTrials = practiceCount + enabledUiIds.length * trialsPerBlock;
  const estMinutes = Math.max(2, Math.round(totalTrials * 0.45 + enabledUiIds.length * 0.7));

  return (
    <div className="animate-stage-enter min-h-screen bg-[#f3f3f4] text-zinc-900">
      <header className="sticky top-0 z-30 bg-[#f3f3f4] px-6 py-4">
        <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-white px-6 py-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04]">
          <div className="flex flex-wrap items-baseline gap-3 min-w-0">
            <h1 className="text-lg font-semibold tracking-tight text-zinc-950 whitespace-nowrap">
              学習ポータルUI評価実験コンソール
            </h1>
            <span className="hidden 2xl:inline text-sm text-zinc-500 whitespace-nowrap">
              Shift+Alt+M（Mac: Shift+Option+M）: 1問スキップ
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyParticipantUrl}
              className="ui-control inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-[#1d4ed8] hover:bg-blue-100/80 whitespace-nowrap cursor-pointer"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>{copiedUrlNotice ? 'URLをコピーしました' : '被験者URLをコピー'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenGallery(enabledUiIds[0] ?? 'u00')}
              className="ui-control inline-flex items-center gap-2 rounded-xl bg-[#f4f4f5] px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
            >
              <Eye className="h-4 w-4 text-zinc-600" aria-hidden="true" />
              <span>全{UI_CATALOG.length}種ギャラリー</span>
            </button>
            <button
              type="button"
              disabled={enabledUiIds.length === 0}
              onClick={handleLaunch}
              className="ui-control inline-flex items-center gap-2 rounded-xl bg-[#1d4ed8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>実験開始（{enabledUiIds.length}種・{totalTrials}試行）</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 pt-2 pb-10 space-y-7">
        {savedSession && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-white px-6 py-4 text-sm shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04]">
            <span className="font-semibold text-zinc-900 tabular-nums">
              中断済みセッション（識別子 {savedSession.config.participantId} ／{' '}
              {savedSession.currentTrialIndex} / {savedSession.plannedTrials.length} 試行）
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onResumeSession}
                className="ui-control rounded-xl bg-[#1d4ed8] px-4 py-2 font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap cursor-pointer"
              >
                途中から再開
              </button>
              <button
                type="button"
                onClick={onDiscardSaved}
                className="ui-control inline-flex items-center gap-1.5 rounded-xl bg-[#f4f4f5] px-4 py-2 font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>破棄</span>
              </button>
            </div>
          </div>
        )}

        <section
          aria-label="実験パラメータ設定"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          <div className="lg:col-span-5 rounded-[20px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-zinc-950">被験者・ブロック構成</h2>
              <span className="rounded-lg bg-[#f4f4f5] px-3 py-1 text-sm font-medium text-zinc-700 tabular-nums">
                想定 約 {estMinutes} 分
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-zinc-600 whitespace-nowrap">URL識別子</span>
                <div className="inline-flex items-center rounded-xl bg-[#f4f4f5] p-1">
                  <button
                    type="button"
                    aria-label="前の番号"
                    onClick={() => stepParticipant(-1)}
                    className="ui-control rounded-lg p-1.5 text-zinc-700 hover:bg-white cursor-pointer"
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
                    className="font-ui-mono w-20 bg-transparent text-center text-sm font-semibold text-zinc-950 focus:outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    aria-label="次の番号"
                    onClick={() => stepParticipant(1)}
                    className="ui-control rounded-lg p-1.5 text-zinc-700 hover:bg-white cursor-pointer"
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
                  className="ui-control inline-flex items-center gap-1 rounded-xl bg-[#f4f4f5] px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>乱数</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-zinc-600 whitespace-nowrap">試行／UI</span>
                <div className="inline-flex rounded-xl bg-[#f4f4f5] p-1 tabular-nums">
                  {[2, 3, 4].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        onUpdateConfig(prev => ({ ...prev, trialsPerBlock: val }))
                      }
                      className={`ui-control rounded-lg px-3 py-1 text-sm whitespace-nowrap cursor-pointer ${
                        trialsPerBlock === val
                          ? 'bg-white text-zinc-950 font-semibold shadow-xs'
                          : 'text-zinc-600 font-medium hover:text-zinc-950'
                      }`}
                    >
                      {val}回
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-zinc-600 whitespace-nowrap">練習</span>
                <div className="inline-flex rounded-xl bg-[#f4f4f5] p-1 tabular-nums">
                  {[
                    { v: 0, l: 'なし' },
                    { v: 1, l: '1回' },
                    { v: 2, l: '2回' },
                    { v: 3, l: '3回' }
                  ].map(item => (
                    <button
                      key={item.v}
                      type="button"
                      onClick={() =>
                        onUpdateConfig(prev => ({ ...prev, practiceCount: item.v }))
                      }
                      className={`ui-control rounded-lg px-3 py-1 text-sm whitespace-nowrap cursor-pointer ${
                        practiceCount === item.v
                          ? 'bg-white text-zinc-950 font-semibold shadow-xs'
                          : 'text-zinc-600 font-medium hover:text-zinc-950'
                      }`}
                    >
                      {item.l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-zinc-600 whitespace-nowrap">U00順</span>
                <div className="inline-flex rounded-xl bg-[#f4f4f5] p-1">
                  {[
                    { id: 'balanced-random' as BaselineOrderMode, label: '順序循環' },
                    { id: 'fixed-first' as BaselineOrderMode, label: '先頭固定' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdateConfig(prev => ({ ...prev, baselineOrderMode: opt.id }))
                      }
                      className={`ui-control rounded-lg px-3 py-1 text-sm whitespace-nowrap cursor-pointer ${
                        baselineOrderMode === opt.id
                          ? 'bg-white text-zinc-950 font-semibold shadow-xs'
                          : 'text-zinc-600 font-medium hover:text-zinc-950'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-[20px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-zinc-950">実験介入条件</h2>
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
                className={`ui-control inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-sm whitespace-nowrap cursor-pointer focus:outline-none ${
                  includeMissTrials
                    ? 'bg-[#f4f4f5] text-zinc-950 font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                    : 'bg-[#f4f4f5] text-zinc-600 font-medium hover:bg-zinc-200/80'
                }`}
              >
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    includeMissTrials ? 'bg-[#1d4ed8]' : 'bg-zinc-400'
                  }`}
                  aria-hidden="true"
                />
                <span>推薦外れ(Miss)混在：{includeMissTrials ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2 space-y-2">
                <span className="block text-sm font-medium text-zinc-600">トリガー方式</span>
                <div className="inline-flex w-full rounded-xl bg-[#f4f4f5] p-1">
                  {[
                    { id: 'static' as TriggerMode, label: '静的固定（1問目から別UI）' },
                    { id: 'history-triggered' as TriggerMode, label: '試行1基準 → 2問目切替' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdateConfig(prev => ({ ...prev, triggerMode: opt.id }))
                      }
                      className={`ui-control flex-1 rounded-lg px-3 py-1.5 text-sm whitespace-nowrap cursor-pointer ${
                        triggerMode === opt.id
                          ? 'bg-white text-zinc-950 font-semibold shadow-xs'
                          : 'text-zinc-600 font-medium hover:text-zinc-950'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2 space-y-2">
                <span className="block text-sm font-medium text-zinc-600">課題教示方針</span>
                <div className="inline-flex flex-wrap w-full rounded-xl bg-[#f4f4f5] p-1 gap-1">
                  {[
                    {
                      id: 'accuracy-priority' as InstructionMode,
                      label: '誤操作防止・正確性重視（推奨）'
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
                      className={`ui-control flex-1 rounded-lg px-4 py-1.5 text-sm whitespace-nowrap cursor-pointer ${
                        instructionMode === opt.id
                          ? 'bg-white text-zinc-950 font-semibold shadow-xs'
                          : 'text-zinc-600 font-medium hover:text-zinc-950'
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

        {/* フィルタ＆セット選択バー（1つの白面へ集約し、罫線・ピル乱立を整理） */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-white px-5 py-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04]">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl bg-[#f4f4f5] p-1" role="radiogroup" aria-label="一覧の表示範囲">
              {(
                [
                  { v: 'active', label: `採用${ACTIVE_EXPERIMENT_CATALOG.length}種` },
                  { v: 'all', label: `全${UI_CATALOG.length}種` }
                ] as const
              ).map(opt => (
                <button
                  key={opt.v}
                  type="button"
                  role="radio"
                  aria-checked={catalogScope === opt.v}
                  onClick={() => {
                    setCatalogScope(opt.v);
                    setCategoryFilter('すべて');
                  }}
                  className={`ui-control rounded-lg px-3.5 py-1 text-sm whitespace-nowrap cursor-pointer ${
                    catalogScope === opt.v
                      ? 'bg-white text-zinc-950 font-semibold shadow-xs'
                      : 'text-zinc-600 font-medium hover:text-zinc-950'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              aria-label="カテゴリ絞り込み"
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value as UiGroupCategory | 'すべて')}
              className="rounded-xl bg-[#f4f4f5] px-3.5 py-1.5 text-sm font-medium text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#1d4ed8] focus:ring-offset-2 focus:ring-offset-white cursor-pointer"
            >
              <option value="すべて">すべてのカテゴリ</option>
              {scopedCategories.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <span className="text-sm text-zinc-500 tabular-nums whitespace-nowrap">
              {visibleCatalog.length} 件表示 ・ {enabledUiIds.length} 件選択中
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset(ACTIVE_EXPERIMENT_UI_IDS)}
              className="ui-control rounded-xl bg-blue-50 px-3.5 py-1.5 text-sm font-semibold text-[#1d4ed8] hover:bg-blue-100/80 whitespace-nowrap cursor-pointer"
            >
              採用{ACTIVE_EXPERIMENT_UI_IDS.length}種を一括選択
            </button>
            <button
              type="button"
              onClick={() => applyPreset([])}
              className="ui-control rounded-xl bg-[#f4f4f5] px-3.5 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-200/80 whitespace-nowrap cursor-pointer"
            >
              全解除
            </button>
          </div>
        </div>

        {enabledUiIds.length === 0 && (
          <div className="rounded-2xl bg-rose-50 px-5 py-3.5 text-sm font-medium text-rose-900">
            少なくとも 1 つ以上の UI パターンを選択してください．
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleCatalog.map(spec => {
            const selected = enabledUiIds.includes(spec.id);
            const isAdopted = ACTIVE_EXPERIMENT_UI_IDS.includes(spec.id);
            return (
              <article
                key={spec.id}
                className={`ui-control flex flex-col justify-between rounded-[20px] p-5 space-y-4 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.05)] ${
                  selected
                    ? 'ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-[#f3f3f4]'
                    : 'ring-1 ring-black/[0.04] opacity-75 hover:opacity-100'
                }`}
              >
                <div className="space-y-3.5">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleUi(spec.id)}
                      className="mt-1 h-4 w-4 accent-[#1d4ed8] cursor-pointer"
                    />
                    <div className="min-w-0">
                      <div className="text-base font-semibold text-zinc-950">{spec.name}</div>
                      <div className="text-sm text-zinc-500">
                        {spec.brandTitle} ／ {spec.referenceModel}
                      </div>
                    </div>
                  </label>

                  {isAdopted ? (
                    <div className="aspect-[16/9.5] w-full overflow-hidden rounded-xl bg-[#f4f4f5] ring-1 ring-black/[0.05]">
                      <img
                        src={`/ui-thumbs/${spec.id}.png`}
                        alt={`${spec.name} プレビュー`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <UiSilhouettePreview uiId={spec.id} accentHex={spec.accentHex} />
                  )}

                  <p className="text-sm leading-[1.6] text-zinc-700">{spec.summary}</p>
                  <p className="text-sm leading-[1.6] text-zinc-500">仮説：{spec.rationale}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-sm">
                  <span className="flex items-center gap-1.5">
                    <span className="rounded-lg bg-[#f4f4f5] px-2.5 py-1 font-medium text-zinc-700 whitespace-nowrap">
                      {spec.category}
                    </span>
                    {!isAdopted && (
                      <span className="rounded-lg bg-zinc-200/70 px-2.5 py-1 font-medium text-zinc-600 whitespace-nowrap">
                        不採用
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenGallery(spec.id)}
                    className="ui-control rounded-xl bg-[#f4f4f5] px-3.5 py-1.5 font-semibold text-zinc-800 hover:bg-blue-50 hover:text-[#1d4ed8] whitespace-nowrap cursor-pointer"
                  >
                    実画面を見る
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <section className="rounded-[20px] bg-white px-6 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] space-y-3">
          <div className="text-sm font-semibold text-zinc-950">
            識別子 {participantId || 'AUTO'} の体験順序プレビュー（{previewOrder.length} 条件）
          </div>
          <div className="flex flex-wrap gap-2 text-sm tabular-nums">
            {previewOrder.length === 0 ? (
              <span className="text-zinc-500">UIが選択されていません．</span>
            ) : (
              previewOrder.map((id, idx) => (
                <span
                  key={id}
                  className="rounded-xl bg-[#f4f4f5] px-3.5 py-1.5 font-medium text-zinc-800 whitespace-nowrap"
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
