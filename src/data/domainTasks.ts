import type { DomainAreaId, TaskMission, TaskType, WorkItem } from '../types/experiment';

interface SeedTemplate {
  title: string;
  contextLabel: string;
  dateLabel: string;
  urgency: 'urgent' | 'normal' | 'done';
  statusLabel: string;
  description: string;
  settingLabel: string;
  options: string[];
  currentOption: string;
}

const DOMAIN_POOL: Record<DomainAreaId, SeedTemplate[]> = {
  announcements: [
    {
      title: '定期試験ガイダンス',
      contextLabel: '教務課',
      dateLabel: '月曜 13:00',
      urgency: 'urgent',
      statusLabel: '受付中',
      description: '試験会場と持込規定の説明会です．参加・確認を選んで保存してください．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    },
    {
      title: '演習室サーバ説明会',
      contextLabel: '情報基盤',
      dateLabel: '火曜 10:30',
      urgency: 'normal',
      statusLabel: '受付中',
      description: '演習用計算ノードの保守予定と利用方法についての説明会です．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    },
    {
      title: '研究室配属の個別面談',
      contextLabel: '学科事務',
      dateLabel: '水曜 15:00',
      urgency: 'urgent',
      statusLabel: '受付中',
      description: '配属希望研究室との個別面談枠です．都合の合う枠に申し込んでください．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    },
    {
      title: '図書館データベース講習',
      contextLabel: '附属図書館',
      dateLabel: '木曜 11:00',
      urgency: 'done',
      statusLabel: '案内中',
      description: '論文検索ツールと文献管理ソフトの実習講習会です．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    },
    {
      title: 'セキュリティ講習会',
      contextLabel: '推進室',
      dateLabel: '金曜 14:00',
      urgency: 'urgent',
      statusLabel: '必須案内',
      description: '学内ネットワーク利用規定の年次説明会です．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    },
    {
      title: '奨学金・継続相談会',
      contextLabel: '学生支援',
      dateLabel: '金曜 16:30',
      urgency: 'normal',
      statusLabel: '受付中',
      description: '次年度給付奨学金の継続手続きに関する個別相談枠です．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    }
  ],
  courses: [
    {
      title: '統計データ解析',
      contextLabel: '佐藤 准教授',
      dateLabel: '月曜 2限',
      urgency: 'urgent',
      statusLabel: '履修受付中',
      description: '重回帰と分散分析の実習講義です．時間割を確認して履修登録を行ってください．',
      settingLabel: '履修登録',
      options: ['未登録', '履修を登録する', '履修を取り消す', 'お気に入りに追加'],
      currentOption: '未登録'
    },
    {
      title: 'UI設計論',
      contextLabel: '田中 教授',
      dateLabel: '火曜 2限',
      urgency: 'normal',
      statusLabel: '履修受付中',
      description: 'プロトタイピングと評価実験を扱う演習科目です．',
      settingLabel: '履修登録',
      options: ['未登録', '履修を登録する', '履修を取り消す', 'お気に入りに追加'],
      currentOption: '未登録'
    },
    {
      title: '認知心理学',
      contextLabel: '山本 教授',
      dateLabel: '水曜 3限',
      urgency: 'urgent',
      statusLabel: '履修受付中',
      description: '視覚探索と選択的注意の実験実習を含む講義です．',
      settingLabel: '履修登録',
      options: ['未登録', '履修を登録する', '履修を取り消す', 'お気に入りに追加'],
      currentOption: '未登録'
    },
    {
      title: '機械学習演習',
      contextLabel: '鈴木 准教授',
      dateLabel: '木曜 1限',
      urgency: 'normal',
      statusLabel: '履修受付中',
      description: 'GPU計算環境を用いたモデル評価の演習科目です．',
      settingLabel: '履修登録',
      options: ['未登録', '履修を登録する', '履修を取り消す', 'お気に入りに追加'],
      currentOption: '未登録'
    },
    {
      title: '研究倫理特論',
      contextLabel: '高橋 教授',
      dateLabel: '金曜 2限',
      urgency: 'done',
      statusLabel: '履修受付中',
      description: '被験者実験の同意手続きと論文執筆ルールを学びます．',
      settingLabel: '履修登録',
      options: ['未登録', '履修を登録する', '履修を取り消す', 'お気に入りに追加'],
      currentOption: '未登録'
    },
    {
      title: '情報工学ゼミ',
      contextLabel: '中村 教授',
      dateLabel: '金曜 4限',
      urgency: 'normal',
      statusLabel: '履修受付中',
      description: '英語論文輪講と卒業研究の中間討論を行うゼミです．',
      settingLabel: '履修登録',
      options: ['未登録', '履修を登録する', '履修を取り消す', 'お気に入りに追加'],
      currentOption: '未登録'
    }
  ],
  submissions: [
    {
      title: '回帰分析レポート',
      contextLabel: '統計データ解析',
      dateLabel: '明日 18:00',
      urgency: 'urgent',
      statusLabel: '未提出',
      description: '重回帰モデルと残差診断図のレポート提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: 'UI評価シート',
      contextLabel: 'UI設計論',
      dateLabel: '2日後',
      urgency: 'urgent',
      statusLabel: '未提出',
      description: '操作問題点5件と重大度評価表の提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: '探索実験レポート',
      contextLabel: '認知心理学',
      dateLabel: '3日後',
      urgency: 'normal',
      statusLabel: '下書き',
      description: '視覚探索の反応時間データと考察レポートの提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: 'ML実装課題',
      contextLabel: '機械学習演習',
      dateLabel: '5日後',
      urgency: 'normal',
      statusLabel: '未提出',
      description: '予測モデル比較スクリプトと検証ログの提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: '倫理チェック表',
      contextLabel: '研究倫理特論',
      dateLabel: '7日後',
      urgency: 'done',
      statusLabel: '提出確認中',
      description: '実験計画の倫理確認チェックシートの提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: 'ゼミ発表スライド',
      contextLabel: '情報工学ゼミ',
      dateLabel: '10日後',
      urgency: 'normal',
      statusLabel: '未提出',
      description: '中間発表会で使用するスライドPDFの提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    }
  ],
  evaluations: [
    {
      title: '分散分析テスト',
      contextLabel: '統計データ解析',
      dateLabel: '78点',
      urgency: 'normal',
      statusLabel: '採点済',
      description: '小テストの採点結果と教員コメントが公開されています．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: 'ワイヤー課題',
      contextLabel: 'UI設計論',
      dateLabel: '91点',
      urgency: 'done',
      statusLabel: '採点済',
      description: '画面設計ワイヤーフレームの評価結果とコメントです．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '心理測定レポート',
      contextLabel: '認知心理学',
      dateLabel: '84点',
      urgency: 'normal',
      statusLabel: '採点済',
      description: '外れ値処理と統計記述の評価結果とコメントです．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '前処理演習',
      contextLabel: '機械学習演習',
      dateLabel: '88点',
      urgency: 'normal',
      statusLabel: '採点済',
      description: '特徴量前処理パイプラインの評価結果とコメントです．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '文献レビュー',
      contextLabel: '研究倫理特論',
      dateLabel: '64点',
      urgency: 'urgent',
      statusLabel: '採点済',
      description: '先行研究まとめと引用チェックの評価結果とコメントです．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '開発振り返り',
      contextLabel: 'ソフト演習',
      dateLabel: '95点',
      urgency: 'done',
      statusLabel: '採点済',
      description: 'チームスプリント評価と教員講評の結果です．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    }
  ],
  alerts: [
    {
      title: '休講・教室変更通知',
      contextLabel: '教務システム',
      dateLabel: '緊急連絡',
      urgency: 'urgent',
      statusLabel: '設定確認',
      description: '当日の休講や試験会場変更の通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '成績公開アラート',
      contextLabel: '学務システム',
      dateLabel: '重要連絡',
      urgency: 'urgent',
      statusLabel: '設定確認',
      description: '成績公開や履修修正期限の通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: 'ログイン検知アラート',
      contextLabel: 'セキュリティ室',
      dateLabel: '安全通知',
      urgency: 'urgent',
      statusLabel: '設定確認',
      description: '学外端末からのログイン検知時の通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '課題差し戻し通知',
      contextLabel: '採点モジュール',
      dateLabel: '課題関連',
      urgency: 'normal',
      statusLabel: '設定確認',
      description: '提出済み課題への教員コメント通知の設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '単位不足チェック',
      contextLabel: '履修判定',
      dateLabel: '履修関連',
      urgency: 'normal',
      statusLabel: '設定確認',
      description: '卒業要件の自動判定結果の通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: 'GPUサーバ利用通知',
      contextLabel: '施設管理',
      dateLabel: '予約関連',
      urgency: 'done',
      statusLabel: '設定確認',
      description: '計算ノードの予約時間・終了前通知の設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    }
  ]
};

const COMPARE_SCORES_LOW = ['58点', '73点', '80点', '85点', '90点', '96点'];
const COMPARE_SCORES_HIGH = ['97点', '62点', '71点', '79点', '84点', '89点'];
const COMPARE_DEADLINES_URGENT = ['明日 18:00', '2日後', '3日後', '5日後', '7日後', '10日後'];
const COMPARE_DEADLINES_LATEST = ['14日後', '明日 18:00', '2日後', '3日後', '5日後', '7日後'];
const COURSE_SLOTS = ['月曜 2限', '火曜 2限', '水曜 3限', '木曜 1限', '金曜 2限', '金曜 4限'];
const ANNOUNCE_SLOTS = ['月曜 13:00', '火曜 10:30', '水曜 15:00', '木曜 11:00', '金曜 14:00', '金曜 16:30'];

function seededRandom(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildItemsForDomain(
  mission: TaskMission,
  domain: DomainAreaId,
  seedKey: string
): WorkItem[] {
  const rng = seededRandom(`${seedKey}-${domain}`);
  const pool = DOMAIN_POOL[domain];

  const activeItems: WorkItem[] = pool.map((tpl, idx) => ({
    id: `${domain}-2026-${idx}`,
    domain,
    title: tpl.title,
    contextLabel: tpl.contextLabel,
    statusLabel: tpl.statusLabel,
    urgency: tpl.urgency,
    dateLabel: tpl.dateLabel,
    description: tpl.description,
    isArchived: false,
    settingLabel: tpl.settingLabel,
    options: tpl.options,
    currentOption: tpl.currentOption
  }));

  if (domain === mission.domain) {
    const targetIdx = activeItems.findIndex(i => i.id === mission.targetItemId);
    const otherIndices = activeItems.map((_, idx) => idx).filter(idx => idx !== targetIdx);

    if (mission.taskType === 'compare-pick') {
      if (domain === 'evaluations') {
        const isLowest = mission.targetOption === '再提出を申し込む';
        const scoreSet = isLowest ? COMPARE_SCORES_LOW : COMPARE_SCORES_HIGH;
        const shuffledOthers = shuffleWithRng(scoreSet.slice(1), rng);
        if (targetIdx >= 0) {
          activeItems[targetIdx].dateLabel = scoreSet[0];
          activeItems[targetIdx].urgency = isLowest ? 'urgent' : 'done';
        }
        otherIndices.forEach((itemIdx, k) => {
          activeItems[itemIdx].dateLabel = shuffledOthers[k];
          activeItems[itemIdx].urgency = 'normal';
        });
      } else if (domain === 'submissions') {
        const isUrgent = mission.targetOption === '提出する';
        const deadlineSet = isUrgent ? COMPARE_DEADLINES_URGENT : COMPARE_DEADLINES_LATEST;
        const shuffledOthers = shuffleWithRng(deadlineSet.slice(1), rng);
        if (targetIdx >= 0) {
          activeItems[targetIdx].dateLabel = deadlineSet[0];
          activeItems[targetIdx].urgency = isUrgent ? 'urgent' : 'normal';
        }
        otherIndices.forEach((itemIdx, k) => {
          activeItems[itemIdx].dateLabel = shuffledOthers[k];
          activeItems[itemIdx].urgency = k === 0 && !isUrgent ? 'urgent' : 'normal';
        });
      }
    } else if (mission.taskType === 'slot-match') {
      const slotPool = domain === 'courses' ? COURSE_SLOTS : ANNOUNCE_SLOTS;
      const targetSlot = mission.targetDateLabel ?? slotPool[0];
      const remainingSlots = shuffleWithRng(
        slotPool.filter(s => s !== targetSlot),
        rng
      );
      if (targetIdx >= 0) {
        activeItems[targetIdx].dateLabel = targetSlot;
      }
      otherIndices.forEach((itemIdx, k) => {
        activeItems[itemIdx].dateLabel = remainingSlots[k] ?? slotPool[k];
      });
    } else if (mission.taskType === 'open-branch') {
      const targetVerdict =
        mission.targetVerdict ??
        '教員コメント：内容を確認しました．「講評を確認済みにする」を選んで保存してください．';
      const altVerdict =
        domain === 'evaluations'
          ? targetVerdict.includes('再提出')
            ? '教員コメント：よく書けています．「講評を確認済みにする」を選んで保存してください．'
            : '教員コメント：一部修正が必要です．「再提出を申し込む」を選んで保存してください．'
          : domain === 'submissions'
            ? targetVerdict.includes('差し替える')
              ? '提出チェック：ファイルを確認しました．「提出する」を選んで保存してください．'
              : '提出チェック：添付ファイルに不備があります．「ファイルを差し替える」を選んで保存してください．'
            : targetVerdict.includes('メール')
              ? '案内：通常のシステム通知です．「画面内のみ表示」を選んで保存してください．'
              : '案内：見落とし防止のため「メールで受け取る」を選んで保存してください．';

      activeItems.forEach((item, idx) => {
        item.statusLabel = 'コメントあり';
        if (idx === targetIdx) {
          item.description = targetVerdict;
        } else {
          item.description = idx % 2 === 0 ? altVerdict : targetVerdict;
        }
      });
    }
  }

  return shuffleWithRng(activeItems, rng);
}

/**
 * バイアス防止ルール：対象領域では Z (Hit/Miss) に従い，非対象領域では通常の緊急項目を優先候補とする．
 */
export function pickCandidateItem(
  items: WorkItem[],
  mission: TaskMission,
  activeDomain: DomainAreaId,
  isHit: boolean
): WorkItem {
  const nonArchived = items.filter(i => !i.isArchived);
  if (activeDomain === mission.domain) {
    const preferredId = isHit ? mission.targetItemId : mission.decoyItemId;
    return nonArchived.find(i => i.id === preferredId) ?? nonArchived[0] ?? items[0];
  }
  return nonArchived.find(i => i.urgency === 'urgent') ?? nonArchived[0] ?? items[0];
}

export function buildAllItemsSnapshot(mission: TaskMission, seedKey: string): WorkItem[] {
  const domains: DomainAreaId[] = ['announcements', 'courses', 'submissions', 'evaluations', 'alerts'];
  return domains.flatMap(domain => buildItemsForDomain(mission, domain, seedKey));
}

const DOMAIN_SHORT_LABEL: Record<DomainAreaId, string> = {
  announcements: '教務連絡',
  courses: '受講科目',
  submissions: '提出物・課題',
  evaluations: '成績・講評',
  alerts: '通知受信'
};

/**
 * ミックスA（均等3型セット）：
 * 1ブロック3試行に「比較判断」「空きコマ照合」「コメント確認」を必ず1問ずつ均等配置する．
 */
export function buildMissionForSlot(
  seedKey: string,
  slotIndex: number,
  forcedTaskType?: TaskType
): TaskMission {
  const rng = seededRandom(`${seedKey}-mixA-v2-slot-${slotIndex}`);
  const cycleTypes: TaskType[] = ['compare-pick', 'slot-match', 'open-branch'];
  const taskType: TaskType = forcedTaskType ?? cycleTypes[slotIndex % 3];

  if (taskType === 'compare-pick') {
    const useEvaluations = Math.floor(slotIndex / 3) % 2 === 0;
    const domain: DomainAreaId = useEvaluations ? 'evaluations' : 'submissions';
    const pool = DOMAIN_POOL[domain];
    const candidateIdx = Math.floor(rng() * pool.length);
    const decoyIdx = (candidateIdx + 1 + Math.floor(rng() * (pool.length - 1))) % pool.length;
    const tpl = pool[candidateIdx];
    const targetItemId = `${domain}-2026-${candidateIdx}`;
    const decoyItemId = `${domain}-2026-${decoyIdx}`;

    if (useEvaluations) {
      const pickLowest = rng() < 0.55;
      const targetOption = pickLowest ? '再提出を申し込む' : '講評を確認済みにする';
      const targetDateLabel = pickLowest ? COMPARE_SCORES_LOW[0] : COMPARE_SCORES_HIGH[0];
      const shortGoal = pickLowest
        ? '一番点数が低い課題 →「再提出を申し込む」'
        : '一番点数が高い課題 →「講評を確認済みにする」';
      return {
        id: `mission-${slotIndex}-compare-${domain}-${candidateIdx}`,
        taskType: 'compare-pick',
        taskTypeLabel: '比較',
        domain,
        targetItemId,
        targetTitle: tpl.title,
        decoyItemId,
        settingLabel: tpl.settingLabel,
        targetOption,
        targetDateLabel,
        cueBadge: '点数を見比べて選択',
        shortGoal,
        fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
      };
    }

    const pickUrgent = rng() < 0.65;
    const targetOption = pickUrgent ? '提出する' : 'ファイルを差し替える';
    const targetDateLabel = pickUrgent ? COMPARE_DEADLINES_URGENT[0] : COMPARE_DEADLINES_LATEST[0];
    const shortGoal = pickUrgent
      ? '一番締切が近い課題 →「提出する」'
      : '一番締切が遅い課題 →「ファイルを差し替える」';
    return {
      id: `mission-${slotIndex}-compare-${domain}-${candidateIdx}`,
      taskType: 'compare-pick',
      taskTypeLabel: '比較',
      domain,
      targetItemId,
      targetTitle: tpl.title,
      decoyItemId,
      settingLabel: tpl.settingLabel,
      targetOption,
      targetDateLabel,
      cueBadge: '締切を見比べて選択',
      shortGoal,
      fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
    };
  }

  if (taskType === 'slot-match') {
    const useCourses = Math.floor(slotIndex / 3) % 2 === 0;
    const domain: DomainAreaId = useCourses ? 'courses' : 'announcements';
    const pool = DOMAIN_POOL[domain];
    const slotPool = useCourses ? COURSE_SLOTS : ANNOUNCE_SLOTS;
    const candidateIdx = Math.floor(rng() * pool.length);
    const decoyIdx = (candidateIdx + 1 + Math.floor(rng() * (pool.length - 1))) % pool.length;
    const targetSlot = slotPool[Math.floor(rng() * slotPool.length)];
    const tpl = pool[candidateIdx];
    const targetItemId = `${domain}-2026-${candidateIdx}`;
    const decoyItemId = `${domain}-2026-${decoyIdx}`;
    const targetOption = useCourses ? '履修を登録する' : '参加を申し込む';
    const shortGoal = `「${targetSlot}」の項目 →「${targetOption}」`;

    return {
      id: `mission-${slotIndex}-slot-${domain}-${candidateIdx}`,
      taskType: 'slot-match',
      taskTypeLabel: '時間割',
      domain,
      targetItemId,
      targetTitle: tpl.title,
      decoyItemId,
      settingLabel: tpl.settingLabel,
      targetOption,
      targetDateLabel: targetSlot,
      cueBadge: `空き時間：${targetSlot}`,
      shortGoal,
      fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
    };
  }

  // open-branch（コメント確認：開いて教員コメント・案内の指示通りに選ぶ）
  const branchDomains: DomainAreaId[] = ['evaluations', 'submissions', 'alerts'];
  const domain = branchDomains[Math.floor(slotIndex / 3) % branchDomains.length];
  const pool = DOMAIN_POOL[domain];
  const candidateIdx = Math.floor(rng() * pool.length);
  const decoyIdx = (candidateIdx + 1 + Math.floor(rng() * (pool.length - 1))) % pool.length;
  const tpl = pool[candidateIdx];
  const targetItemId = `${domain}-2026-${candidateIdx}`;
  const decoyItemId = `${domain}-2026-${decoyIdx}`;
  const isBranchA = rng() < 0.5;

  if (domain === 'evaluations') {
    const targetOption = isBranchA ? '再提出を申し込む' : '講評を確認済みにする';
    const targetVerdict = isBranchA
      ? '教員コメント：一部修正が必要です．「再提出を申し込む」を選んで保存してください．'
      : '教員コメント：よく書けています．「講評を確認済みにする」を選んで保存してください．';
    const shortGoal = `「${tpl.title}」を開き，教員コメントの指示通りに保存`;
    return {
      id: `mission-${slotIndex}-branch-${domain}-${candidateIdx}`,
      taskType: 'open-branch',
      taskTypeLabel: '確認',
      domain,
      targetItemId,
      targetTitle: tpl.title,
      decoyItemId,
      settingLabel: tpl.settingLabel,
      targetOption,
      targetVerdict,
      cueBadge: '詳細の教員コメントを確認',
      shortGoal,
      fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}の${shortGoal}`
    };
  }

  if (domain === 'submissions') {
    const targetOption = isBranchA ? 'ファイルを差し替える' : '提出する';
    const targetVerdict = isBranchA
      ? '提出チェック：添付ファイルに不備があります．「ファイルを差し替える」を選んで保存してください．'
      : '提出チェック：ファイルを確認しました．「提出する」を選んで保存してください．';
    const shortGoal = `「${tpl.title}」を開き，チェック結果の指示通りに保存`;
    return {
      id: `mission-${slotIndex}-branch-${domain}-${candidateIdx}`,
      taskType: 'open-branch',
      taskTypeLabel: '確認',
      domain,
      targetItemId,
      targetTitle: tpl.title,
      decoyItemId,
      settingLabel: tpl.settingLabel,
      targetOption,
      targetVerdict,
      cueBadge: '詳細のチェック結果を確認',
      shortGoal,
      fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}の${shortGoal}`
    };
  }

  const targetOption = isBranchA ? 'メールで受け取る' : '画面内のみ表示';
  const targetVerdict = isBranchA
    ? '案内：見落とし防止のため「メールで受け取る」を選んで保存してください．'
    : '案内：通常のシステム通知です．「画面内のみ表示」を選んで保存してください．';
  const shortGoal = `「${tpl.title}」を開き，案内の指示通りに通知設定を保存`;
  return {
    id: `mission-${slotIndex}-branch-${domain}-${candidateIdx}`,
    taskType: 'open-branch',
    taskTypeLabel: '確認',
    domain,
    targetItemId,
    targetTitle: tpl.title,
    decoyItemId,
    settingLabel: tpl.settingLabel,
    targetOption,
    targetVerdict,
    cueBadge: '詳細の案内を確認',
    shortGoal,
    fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}の${shortGoal}`
  };
}
