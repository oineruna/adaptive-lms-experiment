/**
 * Vercel Blob プライベートストアから全被験者の回答 JSON（v16〜v20 単一 JSON 形式）を一括取得し，
 * exports/ フォルダへ結合 JSON・分析用 CSV 4 種を出力するスクリプト．
 *
 * デフォルトで `debug_skip_`（または `is_debug_skipped: true`）を自動除外する．
 *
 * 使い方：
 *   npx vercel env pull .env.local
 *   node --env-file=.env.local scripts/download_vercel_blobs.mjs
 *
 * オプション：
 *   --include-debug     除外した debug_skip セッションも debug_skipped_sessions.json へ保存
 *   --from-dir <path>   Vercel Blob の代わりにローカルフォルダ内の JSON 群を読み込む（検証・手動バックアップ統合用）
 *   --out <path>        出力先ディレクトリ（既定：exports）
 */
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const opts = { includeDebug: false, fromDir: null, outDir: 'exports' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--include-debug') {
      opts.includeDebug = true;
    } else if (arg === '--from-dir' && argv[i + 1]) {
      opts.fromDir = argv[i + 1];
      i += 1;
    } else if (arg === '--out' && argv[i + 1]) {
      opts.outDir = argv[i + 1];
      i += 1;
    }
  }
  return opts;
}

function csvEsc(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') return v ? '1' : '0';
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsvRow(values) {
  return values.map(csvEsc).join(',');
}

function writeCsv(filePath, headers, rows) {
  const lines = [toCsvRow(headers), ...rows.map(toCsvRow)];
  fs.writeFileSync(filePath, '\uFEFF' + lines.join('\n') + '\n', 'utf8');
}

function joinList(arr, sep = '|') {
  return Array.isArray(arr) ? arr.join(sep) : '';
}

function isDebugEntry(filename, payload) {
  return path.basename(filename).startsWith('debug_skip_') || payload?.is_debug_skipped === true;
}

async function loadEntries(opts) {
  if (opts.fromDir) {
    const dir = path.resolve(process.cwd(), opts.fromDir);
    if (!fs.existsSync(dir)) {
      console.error(`指定ディレクトリが見つかりません：${dir}`);
      process.exit(1);
    }
    const files = fs
      .readdirSync(dir)
      .filter(f => f.toLowerCase().endsWith('.json'))
      .sort();
    return files.map(f => ({
      name: f,
      payload: JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
    }));
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    console.error(
      'BLOB_READ_WRITE_TOKEN が見つかりません．先に `npx vercel env pull .env.local` を実行し，`node --env-file=.env.local scripts/download_vercel_blobs.mjs` で実行してください．'
    );
    process.exit(1);
  }

  const { get, list } = await import('@vercel/blob');
  const allBlobs = [];
  let cursor;
  do {
    const page = await list({ prefix: 'sessions/', cursor, token });
    allBlobs.push(...page.blobs);
    cursor = page.cursor;
  } while (cursor);

  const entries = [];
  for (const blob of allBlobs) {
    if (!blob.pathname.toLowerCase().endsWith('.json')) continue;
    if (!opts.includeDebug && path.basename(blob.pathname).startsWith('debug_skip_')) {
      entries.push({ name: blob.pathname, payload: { is_debug_skipped: true }, skippedBeforeFetch: true });
      continue;
    }
    const res = await get(blob.pathname, { access: 'private', token });
    if (!res || res.statusCode !== 200 || !res.stream) continue;
    const text = await new Response(res.stream).text();
    entries.push({ name: blob.pathname, payload: JSON.parse(text) });
  }
  return entries;
}

const TRIAL_HEADERS = [
  'session_id',
  'participant_id',
  'schema_version',
  'williams_order_row',
  'is_debug_skipped',
  'global_index',
  'block_index',
  'within_block_index',
  'is_practice',
  'target_ui_id',
  'ui_name',
  'change_axis',
  'displayed_ui_id',
  'completed_ui_id',
  'trigger_mode',
  'chrome_mode',
  'instruction_mode',
  'is_post_trigger',
  'is_hit',
  'can_revert',
  'reverted_to_baseline',
  'mission_id',
  'task_type',
  'target_row_zone',
  'target_option_slot',
  'initial_domain',
  'target_domain',
  'domain_tab_distance',
  'target_item_id',
  'target_option',
  'ready_wait_ms',
  'read_time_ms',
  'first_pointer_move_latency_ms',
  'first_action_latency_ms',
  'first_domain_latency_ms',
  'decision_latency_ms',
  'detail_operation_ms',
  'total_ms',
  'log_total_ms',
  'total_mouse_clicks',
  'click_interval_mean_ms',
  'mouse_distance_px',
  'mouse_avg_speed_px_s',
  'optimal_mouse_distance_px',
  'mouse_path_efficiency_ratio',
  'max_deviation_px',
  'mean_segment_deviation_px',
  'mouse_direction_changes',
  'hesitation_pause_count',
  'max_pause_ms',
  'scroll_event_count',
  'scroll_distance_px',
  'key_press_count',
  'window_blur_count',
  'nav_clicks',
  'item_open_clicks',
  'back_to_list_clicks',
  'option_change_clicks',
  'item_hover_count',
  'unique_items_hovered',
  'wrong_item_submits',
  'wrong_option_submits',
  'archive_errors',
  'decoy_clicks',
  'instruction_recheck_count',
  'mission_toggle_count',
  'used_shortcut',
  'viewport_width',
  'viewport_height',
  'pointer_types_used',
  'trajectory_point_count',
  'click_event_count',
  'action_trace_count',
  'trial_debug_skipped'
];

const EVAL_HEADERS = [
  'session_id',
  'participant_id',
  'schema_version',
  'williams_order_row',
  'is_debug_skipped',
  'block_index',
  'ui_id',
  'ui_name',
  'change_axis',
  'trigger_mode',
  'reverted_in_block',
  'ease_rating',
  'findability_rating',
  'predictability_rating',
  'control_rating',
  'naturalness_rating',
  'preference_rating',
  'mean_score',
  'z_ease',
  'z_findability',
  'z_predictability',
  'z_naturalness',
  'z_preference',
  'z_mean',
  'adoption_decision',
  'positive_tags',
  'negative_tags',
  'impression_tags',
  'evaluation_duration_ms',
  'survey_answer_changes',
  'survey_hesitation_pauses',
  'survey_max_pause_ms',
  'survey_mouse_distance_px',
  'survey_click_count',
  'prev_ui_id',
  'dom_nav_to_list',
  'dom_list_columns',
  'dom_contrast_ratio',
  'dom_nav_shift_norm',
  'dom_mean_item_shift_norm',
  'dom_align_change_ratio',
  'prev_dom_nav_shift_norm',
  'prev_dom_align_change_ratio',
  'trigger_perception_note',
  'comment',
  'submitted_at_iso'
];

const PREF_HEADERS = [
  'session_id',
  'participant_id',
  'schema_version',
  'williams_order_row',
  'is_debug_skipped',
  'completed_trial_count',
  'completed_eval_count',
  'total_elapsed_ms',
  'ui_order',
  'favorite_ui_id',
  'fastest_ui_id',
  'easiest_ui_id',
  'hardest_ui_id',
  'preferred_layout_style',
  'preferred_density_style',
  'portal_usage_frequency',
  'operation_style',
  'ui_change_attitude',
  'preferred_menu_position',
  'age_group',
  'gender',
  'handedness',
  'pointing_device',
  'final_survey_duration_ms',
  'survey_answer_changes',
  'survey_hesitation_pauses',
  'survey_mouse_distance_px',
  'survey_zoom_count',
  'survey_zoomed_ui_ids',
  'survey_unique_uis_hovered',
  'env_viewport_width',
  'env_viewport_height',
  'env_screen_width',
  'env_screen_height',
  'env_dpr',
  'env_max_touch_points',
  'env_pointer_types_used',
  'reason_note',
  'post_experiment_note',
  'consented_at_iso',
  'started_at_iso',
  'finished_at_iso',
  'submitted_at_iso'
];

const DOM_HEADERS = [
  'session_id',
  'participant_id',
  'schema_version',
  'block_index',
  'ui_id',
  'captured_at_iso',
  'viewport_width',
  'viewport_height',
  'nav_to_list_relation',
  'nav_to_list_aligned_edges',
  'nav_parent_align',
  'list_parent_align',
  'nav_area_ratio',
  'list_area_ratio',
  'list_column_count',
  'visible_item_count',
  'in_viewport_item_count',
  'interactive_element_count',
  'mean_item_width_px',
  'mean_item_height_px',
  'mean_item_area_norm',
  'mean_font_size_px',
  'mean_border_width_px',
  'mean_border_radius_px',
  'shadowed_item_ratio',
  'mean_item_contrast_ratio',
  'min_item_opacity',
  'max_backdrop_blur_px',
  'has_banner_insert',
  'nav_shift_dist_px',
  'nav_shift_norm',
  'nav_item_mean_shift_px',
  'mean_item_shift_px',
  'mean_item_shift_norm',
  'mean_item_shift_dy_px',
  'max_item_shift_px',
  'mean_item_area_ratio',
  'nav_relation_changed',
  'alignment_change_ratio',
  'alignment_edge_change_ratio',
  'parent_child_align_change_ratio',
  'hidden_item_ratio',
  'out_of_viewport_added_count',
  'prev_ui_id',
  'prev_nav_shift_dist_px',
  'prev_nav_shift_norm',
  'prev_mean_item_shift_px',
  'prev_mean_item_shift_norm',
  'prev_alignment_change_ratio',
  'prev_alignment_edge_change_ratio',
  'prev_parent_child_align_change_ratio',
  'prev_nav_relation_changed',
  'prev_hidden_delta'
];

const opts = parseArgs(process.argv.slice(2));
const entries = await loadEntries(opts);
const outDir = path.resolve(process.cwd(), opts.outDir);
fs.mkdirSync(outDir, { recursive: true });

const prodSessions = [];
const debugSessions = [];
let debugCount = 0;

const trialRows = [];
const evalRows = [];
const prefRows = [];
const domRows = [];

for (const entry of entries) {
  const { name, payload } = entry;
  if (isDebugEntry(name, payload)) {
    debugCount += 1;
    if (opts.includeDebug && !entry.skippedBeforeFetch) {
      debugSessions.push(payload);
    }
    continue;
  }

  prodSessions.push(payload);
  const sid = payload.session_id ?? path.basename(name, '.json');
  const pid = payload.participant_id ?? '';
  const schema = payload.schema_version ?? '';
  const wRow = payload.williams_order_row ?? '';
  const isDbg = Boolean(payload.is_debug_skipped);
  const domMap = payload.dom_summaries ?? {};

  const trials = Array.isArray(payload.trials) ? payload.trials : [];
  for (const r of trials) {
    const logTotalMs =
      r.logTotalMs !== undefined && r.logTotalMs !== null
        ? r.logTotalMs
        : r.totalMs && r.totalMs > 0
          ? Number(Math.log(r.totalMs).toFixed(4))
          : '';
    trialRows.push([
      sid,
      pid,
      schema,
      wRow,
      isDbg,
      r.globalIndex,
      r.blockIndex,
      r.withinBlockIndex,
      Boolean(r.isPractice),
      r.targetUiId,
      r.uiName,
      r.changeAxis,
      r.displayedUiId,
      r.completedUiId,
      r.triggerMode,
      r.chromeMode,
      r.instructionMode,
      Boolean(r.isPostTrigger),
      Boolean(r.isHit),
      Boolean(r.canRevert),
      Boolean(r.revertedToBaseline),
      r.missionId,
      r.taskType,
      r.targetRowZone,
      r.targetOptionSlot,
      r.initialDomain,
      r.targetDomain,
      r.domainTabDistance,
      r.targetItemId,
      r.targetOption,
      r.readyWaitMs,
      r.readTimeMs,
      r.firstPointerMoveLatencyMs,
      r.firstActionLatencyMs,
      r.firstDomainLatencyMs,
      r.decisionLatencyMs,
      r.detailOperationMs,
      r.totalMs,
      logTotalMs,
      r.totalMouseClicks,
      r.clickIntervalMeanMs,
      r.mouseDistancePx,
      r.mouseAvgSpeedPxS,
      r.optimalMouseDistancePx,
      r.mousePathEfficiencyRatio,
      r.maxDeviationPx,
      r.meanSegmentDeviationPx,
      r.mouseDirectionChanges,
      r.hesitationPauseCount,
      r.maxPauseMs,
      r.scrollEventCount,
      r.scrollDistancePx,
      r.keyPressCount,
      r.windowBlurCount,
      r.navClicks,
      r.itemOpenClicks,
      r.backToListClicks,
      r.optionChangeClicks,
      r.itemHoverCount,
      r.uniqueItemsHovered,
      r.wrongItemSubmits,
      r.wrongOptionSubmits,
      r.archiveErrors,
      r.decoyClicks,
      r.instructionRecheckCount,
      r.missionToggleCount,
      Boolean(r.usedShortcut),
      r.viewportWidth,
      r.viewportHeight,
      joinList(r.pointerTypesUsed),
      Array.isArray(r.pointerTrajectory) ? r.pointerTrajectory.length : 0,
      Array.isArray(r.clickEvents) ? r.clickEvents.length : 0,
      Array.isArray(r.actionTrace) ? r.actionTrace.length : 0,
      Boolean(r.isDebugSkipped)
    ]);
  }

  const evals = Array.isArray(payload.evaluations) ? payload.evaluations : [];
  for (const ev of evals) {
    const dom = ev.domSnapshot ?? domMap[ev.uiId] ?? null;
    const st = ev.surveyTelemetry ?? null;
    evalRows.push([
      sid,
      pid,
      schema,
      wRow,
      isDbg,
      ev.blockIndex,
      ev.uiId,
      ev.uiName,
      ev.changeAxis,
      ev.triggerMode,
      Boolean(ev.revertedInBlock),
      ev.easeRating,
      ev.findabilityRating ?? '',
      ev.predictabilityRating ?? '',
      ev.controlRating ?? '',
      ev.naturalnessRating,
      ev.preferenceRating ?? '',
      typeof ev.meanScore === 'number' ? ev.meanScore.toFixed(4) : '',
      ev.zEase ?? '',
      ev.zFindability ?? '',
      ev.zPredictability ?? '',
      ev.zNaturalness ?? '',
      ev.zPreference ?? '',
      ev.zMean ?? '',
      ev.adoptionDecision ?? '',
      joinList(ev.positiveTags),
      joinList(ev.negativeTags),
      joinList(ev.impressionTags),
      ev.evaluationDurationMs ?? '',
      st?.answerChangeCount ?? '',
      st?.hesitationPauseCount ?? '',
      st?.maxPauseMs ?? '',
      st?.mouseDistancePx ?? '',
      st?.clickCount ?? '',
      dom?.prevUiId ?? '',
      dom?.navToListRelation ?? '',
      dom?.listColumnCount ?? '',
      dom?.meanItemContrastRatio ?? '',
      dom?.navShiftNorm ?? '',
      dom?.meanItemShiftNorm ?? '',
      dom?.alignmentChangeRatio ?? '',
      dom?.prevNavShiftNorm ?? '',
      dom?.prevAlignmentChangeRatio ?? '',
      ev.triggerPerceptionNote ?? '',
      ev.comment ?? '',
      ev.submittedAtIso ?? ''
    ]);
  }

  const pref = payload.final_preference ?? {};
  const pst = pref.surveyTelemetry ?? null;
  const env = payload.environment ?? {};
  prefRows.push([
    sid,
    pid,
    schema,
    wRow,
    isDbg,
    trials.filter(t => !t.isPractice).length,
    evals.length,
    payload.total_elapsed_ms ?? '',
    joinList(payload.ui_order),
    pref.favoriteUiId ?? '',
    pref.fastestUiId ?? '',
    pref.easiestUiId ?? '',
    pref.hardestUiId ?? '',
    pref.preferredLayoutStyle ?? '',
    pref.preferredDensityStyle ?? '',
    pref.portalUsageFrequency ?? '',
    pref.operationStyle ?? '',
    pref.uiChangeAttitude ?? '',
    pref.preferredMenuPosition ?? '',
    pref.ageGroup ?? '',
    pref.gender ?? '',
    pref.handedness ?? '',
    pref.pointingDevice ?? '',
    pref.finalSurveyDurationMs ?? '',
    pst?.answerChangeCount ?? '',
    pst?.hesitationPauseCount ?? '',
    pst?.mouseDistancePx ?? '',
    pst?.zoomCount ?? '',
    joinList(pst?.zoomedUiIds),
    pst?.uniqueUisHovered ?? '',
    env.viewportWidth ?? '',
    env.viewportHeight ?? '',
    env.screenWidth ?? '',
    env.screenHeight ?? '',
    env.devicePixelRatio ?? '',
    env.maxTouchPoints ?? '',
    joinList(env.pointerTypesUsed),
    pref.reasonNote ?? '',
    payload.post_experiment_note ?? '',
    payload.consented_at_iso ?? '',
    payload.started_at_iso ?? '',
    payload.finished_at_iso ?? '',
    pref.submittedAtIso ?? ''
  ]);

  for (const [uiKey, d] of Object.entries(domMap)) {
    if (!d || typeof d !== 'object') continue;
    domRows.push([
      sid,
      pid,
      schema,
      d.blockIndex,
      d.uiId ?? uiKey,
      d.capturedAtIso,
      d.viewportWidth,
      d.viewportHeight,
      d.navToListRelation,
      joinList(d.navToListAlignedEdges),
      joinList(d.navParentAlign),
      joinList(d.listParentAlign),
      d.navAreaRatio,
      d.listAreaRatio,
      d.listColumnCount,
      d.visibleItemCount,
      d.inViewportItemCount,
      d.interactiveElementCount,
      d.meanItemWidthPx,
      d.meanItemHeightPx,
      d.meanItemAreaNorm,
      d.meanFontSizePx,
      d.meanBorderWidthPx,
      d.meanBorderRadiusPx,
      d.shadowedItemRatio,
      d.meanItemContrastRatio,
      d.minItemOpacity,
      d.maxBackdropBlurPx,
      d.hasBannerInsert,
      d.navShiftDistPx,
      d.navShiftNorm,
      d.navItemMeanShiftPx,
      d.meanItemShiftPx,
      d.meanItemShiftNorm,
      d.meanItemShiftDyPx,
      d.maxItemShiftPx,
      d.meanItemAreaRatio,
      d.navRelationChanged,
      d.alignmentChangeRatio,
      d.alignmentEdgeChangeRatio,
      d.parentChildAlignChangeRatio,
      d.hiddenItemRatio,
      d.outOfViewportAddedCount,
      d.prevUiId,
      d.prevNavShiftDistPx,
      d.prevNavShiftNorm,
      d.prevMeanItemShiftPx,
      d.prevMeanItemShiftNorm,
      d.prevAlignmentChangeRatio,
      d.prevAlignmentEdgeChangeRatio,
      d.prevParentChildAlignChangeRatio,
      d.prevNavRelationChanged,
      d.prevHiddenDelta
    ]);
  }
}

fs.writeFileSync(path.join(outDir, 'all_sessions.json'), JSON.stringify(prodSessions, null, 2), 'utf8');
writeCsv(path.join(outDir, 'all_trials.csv'), TRIAL_HEADERS, trialRows);
writeCsv(path.join(outDir, 'all_evaluations.csv'), EVAL_HEADERS, evalRows);
writeCsv(path.join(outDir, 'all_final_preferences.csv'), PREF_HEADERS, prefRows);
writeCsv(path.join(outDir, 'all_dom_summaries.csv'), DOM_HEADERS, domRows);

if (opts.includeDebug) {
  fs.writeFileSync(
    path.join(outDir, 'debug_skipped_sessions.json'),
    JSON.stringify(debugSessions, null, 2),
    'utf8'
  );
}

console.log(
  `Processed ${entries.length} file(s): ${prodSessions.length} production exported, ${debugCount} debug_skip excluded.`
);
console.log(
  `Rows -> trials: ${trialRows.length}, evaluations: ${evalRows.length}, final_preferences: ${prefRows.length}, dom_summaries: ${domRows.length}`
);
console.log(`Output directory: ${outDir}`);
