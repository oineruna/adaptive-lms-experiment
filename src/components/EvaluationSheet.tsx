import React, { useEffect, useRef, useState } from 'react';
import { CheckSquare, Send } from 'lucide-react';
import { EVALUATION_QUESTIONS, buildEvaluationRecord } from '../core/sessionEngine';
import { UI_CATALOG_MAP } from '../data/uiCatalog';
import type {
  AdoptionDecision,
  BlockEvaluation,
  PointerSample,
  SurveyAnswerChangeEvent,
  SurveyTelemetry,
  TriggerMode,
  UiVariantId
} from '../types/experiment';

interface EvaluationSheetProps {
  blockIndex: number;
  totalBlocks: number;
  uiId: UiVariantId;
  triggerMode: TriggerMode;
  revertedInBlock: boolean;
  completedTrialCount?: number;
  allTrialsCorrect?: boolean;
  onSubmit: (evaluation: BlockEvaluation) => void;
}

const IMPRESSION_TAG_OPTIONS = [
  '操作手順・配置',
  '配色・色合い',
  '丸み・質感',
  '文字・見やすさ'
] as const;

const ADOPTION_OPTIONS: ReadonlyArray<{ value: AdoptionDecision; label: string }> = [
  { value: 'keep', label: 'そのまま使う' },
  { value: 'keep-with-guide', label: '簡単な案内があれば使う' },
  { value: 'revert', label: '普段の画面へ戻す' }
];

export const EvaluationSheet: React.FC<EvaluationSheetProps> = ({
  blockIndex,
  totalBlocks,
  uiId,
  triggerMode,
  revertedInBlock,
  completedTrialCount,
  allTrialsCorrect = false,
  onSubmit
}) => {
  const [scores, setScores] = useState<Record<string, number>>({});
  const [adoptionDecision, setAdoptionDecision] = useState<AdoptionDecision | null>(null);
  const [positiveTags, setPositiveTags] = useState<string[]>([]);
  const [negativeTags, setNegativeTags] = useState<string[]>([]);
  const [comment, setComment] = useState<string>('');
  const [triggerNote, setTriggerNote] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const submittedRef = useRef<boolean>(false);
  const openedAtRef = useRef<number>(performance.now());
  const telemetryRef = useRef({
    mouseDistancePx: 0,
    mouseDirectionChanges: 0,
    hesitationPauseCount: 0,
    maxPauseMs: 0,
    clickCount: 0,
    answerChangeCount: 0,
    answerChangeTrace: [] as SurveyAnswerChangeEvent[],
    pointerTrajectory: [] as PointerSample[],
    lastX: null as number | null,
    lastY: null as number | null,
    lastVx: 0,
    lastVy: 0,
    lastMoveAtMs: performance.now(),
    lastSampleAtMs: 0
  });

  useEffect(() => {
    const startMs = openedAtRef.current;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const t = telemetryRef.current;
      const gap = now - t.lastMoveAtMs;
      if (gap >= 1200) {
        t.hesitationPauseCount += 1;
        if (gap > t.maxPauseMs) t.maxPauseMs = Math.round(gap);
      }
      if (t.lastX !== null && t.lastY !== null) {
        const dx = e.clientX - t.lastX;
        const dy = e.clientY - t.lastY;
        const dist = Math.hypot(dx, dy);
        if (dist >= 2) {
          t.mouseDistancePx += dist;
          t.lastMoveAtMs = now;
          if (dist >= 6) {
            if (t.lastVx !== 0 || t.lastVy !== 0) {
              if (dx * t.lastVx + dy * t.lastVy < 0) t.mouseDirectionChanges += 1;
            }
            t.lastVx = dx;
            t.lastVy = dy;
          }
        }
      }
      t.lastX = e.clientX;
      t.lastY = e.clientY;
      if (t.pointerTrajectory.length < 600 && now - t.lastSampleAtMs >= 100) {
        t.lastSampleAtMs = now;
        t.pointerTrajectory.push([
          Math.max(0, Math.round(now - startMs)),
          Math.round(e.clientX),
          Math.round(e.clientY)
        ]);
      }
    };
    const onDown = () => {
      telemetryRef.current.clickCount += 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, true);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown, true);
    };
  }, []);

  const recordAnswerChange = (question: string, from: string | null, to: string) => {
    if (from === to) return;
    const t = telemetryRef.current;
    if (from !== null) t.answerChangeCount += 1;
    if (t.answerChangeTrace.length < 120) {
      t.answerChangeTrace.push({
        tMs: Math.max(0, Math.round(performance.now() - openedAtRef.current)),
        question,
        from,
        to
      });
    }
  };

  const spec = UI_CATALOG_MAP[uiId];
  const allAnswered =
    EVALUATION_QUESTIONS.every(q => typeof scores[q.key] === 'number') &&
    adoptionDecision !== null;
  const askTriggerNotice = triggerMode === 'history-triggered' && uiId !== 'u00';

  const togglePositiveTag = (tag: string) => {
    setPositiveTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
    setNegativeTags(prev => prev.filter(t => t !== tag));
  };

  const toggleNegativeTag = (tag: string) => {
    setNegativeTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
    setPositiveTags(prev => prev.filter(t => t !== tag));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered || !adoptionDecision || submitted || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    const combinedImpressionTags = [
      ...positiveTags.map(t => `+${t}`),
      ...negativeTags.map(t => `-${t}`)
    ];
    const durationMs = Math.max(0, Math.round(performance.now() - openedAtRef.current));
    const tel = telemetryRef.current;
    const surveyTelemetry: SurveyTelemetry = {
      durationMs,
      mouseDistancePx: Math.round(tel.mouseDistancePx),
      mouseDirectionChanges: tel.mouseDirectionChanges,
      hesitationPauseCount: tel.hesitationPauseCount,
      maxPauseMs: tel.maxPauseMs,
      clickCount: tel.clickCount,
      answerChangeCount: tel.answerChangeCount,
      answerChangeTrace: tel.answerChangeTrace,
      pointerTrajectory: tel.pointerTrajectory
    };
    onSubmit(
      buildEvaluationRecord(
        blockIndex,
        uiId,
        triggerMode,
        revertedInBlock,
        {
          easeRating: scores.easeRating,
          predictabilityRating: scores.predictabilityRating,
          naturalnessRating: scores.naturalnessRating
        },
        comment.trim(),
        askTriggerNotice ? triggerNote.trim() : undefined,
        {
          adoptionDecision,
          impressionTags: combinedImpressionTags,
          positiveTags,
          negativeTags,
          evaluationDurationMs: durationMs,
          surveyTelemetry
        }
      )
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`画面 ${blockIndex + 1} の評価アンケート`}
      // avoid-ai-design-ignore: K3
      className="animate-backdrop-fade fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/32 backdrop-blur-md p-4 sm:p-5 [@media(max-height:680px)]:p-2.5 overflow-y-auto"
    >
      <form
        onSubmit={handleSubmit}
        className="animate-stage-enter my-auto w-full max-w-[920px] overflow-hidden rounded-[22px] bg-white shadow-[0_16px_44px_rgba(0,0,0,0.18)] ring-1 ring-black/[0.06]"
      >
        {/* タイトルバー（1行に収めつつ完了バッジ・進捗を整理） */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-8 pt-5 pb-2.5 [@media(max-height:680px)]:px-7 [@media(max-height:680px)]:pt-3.5 [@media(max-height:680px)]:pb-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-base font-semibold tracking-tight text-zinc-950 whitespace-nowrap">
              直前の画面（画面 {blockIndex + 1}：{spec.brandTitle}）の評価
            </h1>
            {allTrialsCorrect && typeof completedTrialCount === 'number' && completedTrialCount > 0 && (
              <span
                data-testid="eval-completed-badge"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#eef7f0] px-3 py-0.5 text-sm font-semibold text-[#166534] ring-1 ring-[#bbf7d0] whitespace-nowrap"
              >
                <CheckSquare className="h-4 w-4 shrink-0 text-[#15803d]" aria-hidden="true" />
                <span>正解！全 {completedTrialCount} 問保存済</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5 text-sm tabular-nums">
            {revertedInBlock && (
              <span className="font-medium text-[#1e40af] whitespace-nowrap">
                標準表示へ戻し済み
              </span>
            )}
            <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-0.5 font-semibold text-[#1d4ed8] whitespace-nowrap">
              Q1〜Q4：各1つ選択（必須）
            </span>
            <span className="font-semibold text-zinc-500 whitespace-nowrap">
              {blockIndex + 1} / {totalBlocks}
            </span>
          </div>
        </div>

        {/* 本体（不要な罫線を削り，余白と面コントラストで整理） */}
        <div className="px-8 py-2 space-y-4 [@media(max-height:680px)]:px-7 [@media(max-height:680px)]:py-1 [@media(max-height:680px)]:space-y-2.5">
          <div className="space-y-3.5 [@media(max-height:680px)]:space-y-2">
            {EVALUATION_QUESTIONS.map((q, idx) => (
              <fieldset key={q.key} className="space-y-2 [@media(max-height:680px)]:space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold leading-snug text-zinc-900">
                    Q{idx + 1}. {q.label}
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-label={q.label}
                  className="grid grid-cols-5 gap-3 tabular-nums"
                >
                  {[1, 2, 3, 4, 5].map(val => {
                    const active = scores[q.key] === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        role="radio"
                        disabled={submitted}
                        aria-checked={active}
                        onClick={() => {
                          recordAnswerChange(
                            q.key,
                            typeof scores[q.key] === 'number' ? String(scores[q.key]) : null,
                            String(val)
                          );
                          setScores(prev => ({ ...prev, [q.key]: val }));
                        }}
                        className={`ui-control flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 [@media(max-height:680px)]:py-1.5 text-sm cursor-pointer disabled:opacity-50 focus:outline-none ${
                          active
                            ? 'bg-[#f4f4f5] text-zinc-950 font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                            : 'bg-[#f4f4f5] text-zinc-700 font-medium hover:bg-[#e8e8ec]'
                        }`}
                      >
                        <span className="text-base font-semibold leading-none">{val}</span>
                        <span
                          className={`text-sm leading-tight whitespace-nowrap ${
                            active ? 'text-zinc-900 font-medium' : 'text-zinc-600 font-normal'
                          }`}
                        >
                          {q.scaleLabels[val - 1]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          {/* Q4: 適応採択意思（3択：普段の大学ポータルと比較して回答） */}
          <fieldset className="space-y-2 pt-0.5 [@media(max-height:680px)]:space-y-1.5 [@media(max-height:680px)]:pt-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-semibold leading-snug text-zinc-900">
                {triggerMode === 'history-triggered'
                  ? `Q4. 普段使っている大学ポータルが，この画面（${spec.brandTitle}）へ自動切替されたらどうしますか？`
                  : `Q4. 普段使っている大学ポータルが，この画面（${spec.brandTitle}）に変わったらどうしますか？`}
              </span>
              <span className="text-sm text-zinc-500 whitespace-nowrap">
                ※画面 1 ではなく普段のポータルと比較
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="適応採択意思">
              {ADOPTION_OPTIONS.map(opt => {
                const active = adoptionDecision === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    disabled={submitted}
                    aria-checked={active}
                    onClick={() => {
                      recordAnswerChange('adoptionDecision', adoptionDecision, opt.value);
                      setAdoptionDecision(opt.value);
                    }}
                    className={`ui-control rounded-xl px-3 py-2 [@media(max-height:680px)]:py-1.5 text-sm whitespace-nowrap cursor-pointer disabled:opacity-50 focus:outline-none ${
                      active
                        ? 'bg-[#f4f4f5] text-zinc-950 font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-white'
                        : 'bg-[#f4f4f5] text-zinc-700 font-medium hover:bg-[#e8e8ec]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 印象の要因チップ（重複していた「複数選択可・任意」を1つに統合） */}
          <div className="rounded-xl bg-[#f4f4f5] px-5 py-3 space-y-2 [@media(max-height:680px)]:px-4 [@media(max-height:680px)]:py-2 [@media(max-height:680px)]:space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-zinc-900">印象に残った点</span>
              <span className="inline-flex items-center rounded-lg bg-white px-2.5 py-0.5 text-sm font-medium text-zinc-600 whitespace-nowrap">
                任意
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-zinc-600 min-w-[96px] whitespace-nowrap">
                良かった点
              </span>
              <div className="flex flex-wrap gap-2.5">
                {IMPRESSION_TAG_OPTIONS.map(tag => {
                  const active = positiveTags.includes(tag);
                  return (
                    <button
                      key={`pos-${tag}`}
                      type="button"
                      disabled={submitted}
                      aria-pressed={active}
                      onClick={() => togglePositiveTag(tag)}
                      className={`ui-control rounded-lg px-3 py-1.5 [@media(max-height:680px)]:py-1 text-sm whitespace-nowrap cursor-pointer focus:outline-none ${
                        active
                          ? 'bg-white text-zinc-950 font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-[#f4f4f5]'
                          : 'bg-white text-zinc-700 font-medium hover:bg-zinc-200/70'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-zinc-600 min-w-[96px] whitespace-nowrap">
                気になった点
              </span>
              <div className="flex flex-wrap gap-2.5">
                {IMPRESSION_TAG_OPTIONS.map(tag => {
                  const active = negativeTags.includes(tag);
                  return (
                    <button
                      key={`neg-${tag}`}
                      type="button"
                      disabled={submitted}
                      aria-pressed={active}
                      onClick={() => toggleNegativeTag(tag)}
                      className={`ui-control rounded-lg px-3 py-1.5 [@media(max-height:680px)]:py-1 text-sm whitespace-nowrap cursor-pointer focus:outline-none ${
                        active
                          ? 'bg-white text-zinc-950 font-semibold ring-2 ring-[#1d4ed8] ring-offset-2 ring-offset-[#f4f4f5]'
                          : 'bg-white text-zinc-700 font-medium hover:bg-zinc-200/70'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <label
                htmlFor="eval-comment"
                className="text-sm font-medium text-zinc-600 min-w-[96px] whitespace-nowrap"
              >
                一言メモ
              </label>
              <input
                id="eval-comment"
                type="text"
                disabled={submitted}
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="気になった点があれば一言（任意）"
                className="flex-1 min-w-[220px] rounded-lg bg-white px-3.5 py-1.5 [@media(max-height:680px)]:py-1 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
              />
            </div>
          </div>

          {askTriggerNotice && (
            <div className="space-y-1.5">
              <label htmlFor="trigger-note" className="block text-sm font-semibold text-zinc-900">
                任意：画面が変わった瞬間，操作の流れが途切れたか教えてください
              </label>
              <input
                id="trigger-note"
                type="text"
                value={triggerNote}
                onChange={e => setTriggerNote(e.target.value)}
                placeholder="例：気づいたがすぐ慣れた / 項目を探し直した など"
                className="w-full rounded-lg bg-[#f4f4f5] px-3.5 py-2 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8] focus:ring-offset-2 focus:ring-offset-white"
              />
            </div>
          )}
        </div>

        {/* フッター送信バー */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-8 pt-2.5 pb-5 [@media(max-height:680px)]:px-7 [@media(max-height:680px)]:pt-1.5 [@media(max-height:680px)]:pb-3">
          <span className="text-sm text-zinc-500">
            {allAnswered
              ? '必須項目の回答が完了しました．次へ進めます．'
              : 'Q1〜Q4 すべてを選択してください．'}
          </span>
          <button
            type="submit"
            disabled={!allAnswered || submitted}
            className="ui-control inline-flex items-center gap-2 rounded-xl bg-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1e40af] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{submitted ? '保存中...' : '評価を保存して次へ進む'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
