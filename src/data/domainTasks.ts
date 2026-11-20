import type { DomainAreaId, TaskMission, WorkItem } from '../types/experiment';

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
      title: '後期定期試験の時間割確定通知',
      contextLabel: '教務課・試験係',
      dateLabel: '11月24日 公開',
      urgency: 'urgent',
      statusLabel: '要手続き・未申請',
      description: '情報工学科の試験教室および持込許可資料一覧が確定しました．該当科目の受験区分申請を完了してください．',
      settingLabel: '受験区分・配慮申請ステータス',
      options: ['未確認のまま保持', '通常教室受験で確定', '追試・振替受験を申請', '時間割重複を教務へ申告'],
      currentOption: '未確認のまま保持'
    },
    {
      title: '実験演習室のネットワーク保守連絡',
      contextLabel: '情報基盤センター',
      dateLabel: '11月26日 公開',
      urgency: 'normal',
      statusLabel: '要確認',
      description: '土曜深夜の認証サーバ切替に伴うポータル一時停止と，演習計算ノード上の保存先指定に関する申請案内です．',
      settingLabel: '保守時間帯の計算ジョブ扱い',
      options: ['自動停止（未退避）', '保守終了後に自動再開', '退避領域へ研究データ移動', '保守対象外ノードへ切替'],
      currentOption: '自動停止（未退避）'
    },
    {
      title: '卒業研究・研究室配属説明会の案内',
      contextLabel: '学科事務室',
      dateLabel: '11月29日 公開',
      urgency: 'normal',
      statusLabel: '志望登録受付中',
      description: '第1〜第3希望調査フォームの記入期限と各研究室の面談予約枠の選択に関する配布案内です．',
      settingLabel: '面談参加および配属応募区分',
      options: ['応募区分未選択（保留）', '第1希望研究室の面談予約', '全体説明会のみアーカイブ視聴', '早期配属推薦枠へ申請'],
      currentOption: '応募区分未選択（保留）'
    },
    {
      title: '冬季休業中の図書館開館スケジュール',
      contextLabel: '附属図書館',
      dateLabel: '12月03日 公開',
      urgency: 'done',
      statusLabel: '案内確認済み',
      description: '年末期間の特別開館時間および年末年始に伴う図書・論文複写資料の貸出区分申請案内です．',
      settingLabel: '冬季特別貸出の利用区分',
      options: ['通常2週間貸出のまま', '冬季長期・特別貸出を申請', '電子文献リモート閲覧のみ', '研究室取置き制度を利用'],
      currentOption: '通常2週間貸出のまま'
    },
    {
      title: '情報セキュリティ年次テスト受講案内',
      contextLabel: 'セキュリティ推進室',
      dateLabel: '12月05日 公開',
      urgency: 'urgent',
      statusLabel: '未受験・必須',
      description: '全学生対象のオンライン受講確認テストについて，完了期限までに受講ステータスと宣誓登録を行ってください．',
      settingLabel: '受講および規定宣誓ステータス',
      options: ['未着手（アカウント制限注意）', '合格済み・運用規定へ同意確定', '英語版テストでの受験へ変更', '再受験（フォローアップ）申込'],
      currentOption: '未着手（アカウント制限注意）'
    }
  ],
  courses: [
    {
      title: '統計データ解析基礎',
      contextLabel: '担当：佐藤 健一 准教授',
      dateLabel: '火曜 2限',
      urgency: 'urgent',
      statusLabel: '履修確定前',
      description: '第7回「重回帰分析と多重共線性」の配付および卒業要件上の履修単位区分を確定してください．',
      settingLabel: '履修登録区分（単位認定）',
      options: ['仮登録（確定前）', '必修科目として正式履修', '選択単位として履修確定', '聴講のみ（単位認定なし）'],
      currentOption: '仮登録（確定前）'
    },
    {
      title: 'インタラクション設計論',
      contextLabel: '担当：田中 美咲 教授',
      dateLabel: '水曜 3限',
      urgency: 'normal',
      statusLabel: '発表枠調整中',
      description: 'プロトタイピング手法とヒューリスティック評価に関する最終プレゼン日程・制作形態を登録してください．',
      settingLabel: '演習発表スロットの選択',
      options: ['日程未定（調整中）', '12月中旬・グループ発表枠', '1月中旬・グループ発表枠', '個人制作（書面審査）へ変更'],
      currentOption: '日程未定（調整中）'
    },
    {
      title: '認知心理学概論',
      contextLabel: '担当：山本 浩二 教授',
      dateLabel: '木曜 1限',
      urgency: 'urgent',
      statusLabel: '単位算入未設定',
      description: '視覚探索と選択的注意に関する実験被験者参加クレジットをどの評価区分へ算入するか指定してください．',
      settingLabel: '実験クレジット算入区分',
      options: ['算入先未設定（保留）', '本講義の平常点へ算入', '実験演習科目の必須枠へ充当', '期末加算ボーナス点へ振替'],
      currentOption: '算入先未設定（保留）'
    },
    {
      title: '機械学習システム演習',
      contextLabel: '担当：鈴木 大輔 准教授',
      dateLabel: '金曜 2限',
      urgency: 'normal',
      statusLabel: '環境割当可',
      description: '第6週の深層モデル検証用ノートブックで利用する演習計算環境の割り当て区分を選択してください．',
      settingLabel: '計算リソース環境設定',
      options: ['標準CPUノードのまま利用', 'GPU専有コンテナを割当', '提出前48時間のみ一時確保', '外部クラウド環境と連携'],
      currentOption: '標準CPUノードのまま利用'
    },
    {
      title: '研究倫理・論文執筆法',
      contextLabel: '担当：高橋 恵子 教授',
      dateLabel: '月曜 4限',
      urgency: 'done',
      statusLabel: '履修確認中',
      description: '被験者実験の同意取得手続きおよび倫理講習受講記録をどの学位審査要件に紐付けるか確定します．',
      settingLabel: '修了要件との紐付け区分',
      options: ['要件紐付け未完了', '卒業・修了研究要件へ紐付け', '副専攻・他学科枠として計上', '既得単位による免除を申請'],
      currentOption: '既得単位による免除を申請'
    }
  ],
  submissions: [
    {
      title: '回帰分析レポート',
      contextLabel: '統計データ解析基礎',
      dateLabel: '11月24日 18:00締切',
      urgency: 'urgent',
      statusLabel: '未提出・締切間近',
      description: '配布CSVを用いた重回帰モデルと残差診断図について，成績評価対象としての提出区分を確定してください．',
      settingLabel: '提出ステータスと公開範囲',
      options: ['下書き保存（採点対象外）', '最終版PDFとして本提出', 'ピアレビュー対象として共有提出', '参考添付（教員閲覧のみ・無採点）'],
      currentOption: '下書き保存（採点対象外）'
    },
    {
      title: 'ユーザビリティ評価レポート',
      contextLabel: 'インタラクション設計論',
      dateLabel: '11月28日 23:59締切',
      urgency: 'urgent',
      statusLabel: '下書き編集中',
      description: 'Webアプリの操作問題点5件と重大度評価表について，個人・共同いずれの形式で提出確定するか指定します．',
      settingLabel: '提出形式と公開先区分',
      options: ['下書き編集中（未提出）', '教員限定公開で正式提出', '班代表として共同版を確定提出', '発表スライドを同梱して提出'],
      currentOption: '下書き編集中（未提出）'
    },
    {
      title: '視覚探索課題の実験考察',
      contextLabel: '認知心理学概論',
      dateLabel: '12月02日 17:00締切',
      urgency: 'normal',
      statusLabel: 'データ未添付',
      description: '集合探索と特徴探索の傾き比較レポートについて，実験生データの同梱および匿名化処理区分を決定してください．',
      settingLabel: 'データ添付と提出確定区分',
      options: ['草稿のみ保存（未提出）', '生データCSV同梱で本提出', '匿名加工済みデータのみで提出', '倫理確認保留（再検証待ち）'],
      currentOption: '草稿のみ保存（未提出）'
    },
    {
      title: 'モデル比較コーディング課題',
      contextLabel: '機械学習システム演習',
      dateLabel: '12月06日 23:59締切',
      urgency: 'normal',
      statusLabel: '自動検証待ち',
      description: '混合効果モデルと決定木の予測精度比較スクリプトについて，自動採点テストと提出扱いを確定します．',
      settingLabel: '採点実行および提出扱い',
      options: ['ローカル確認中（未提出）', '自動採点キューへ本提出', '遅延事由書を添付して提出', 'テストのみ実行（正式提出しない）'],
      currentOption: 'ローカル確認中（未提出）'
    },
    {
      title: '研究倫理チェックリスト提出',
      contextLabel: '研究倫理・論文執筆法',
      dateLabel: '11月18日 回付中',
      urgency: 'done',
      statusLabel: '指導教員確認待ち',
      description: '倫理審査申請チェックシートの提出区分です．委員会回付または修正差し替えのステータスを更新してください．',
      settingLabel: '審査回付ステータス設定',
      options: ['仮登録（教員確認待ち）', '委員会審査用として正式提出', '改訂版の差し替え申請中', '前年度流用の参考記録（審査外）'],
      currentOption: '仮登録（教員確認待ち）'
    }
  ],
  evaluations: [
    {
      title: '第4回小テスト（分散分析）',
      contextLabel: '統計データ解析基礎',
      dateLabel: '得点：78 / 100点',
      urgency: 'urgent',
      statusLabel: '成績確定前',
      description: '交互作用の解釈に関する講評が記載されています．この仮得点での成績確定または再査定申請を選んでください．',
      settingLabel: '採点承認および再査定申請',
      options: ['講評未確認（仮得点保留）', '採点内容を承認して成績確定', '設問3の採点基準再査定を申請', 'オフィスアワー質問を予約'],
      currentOption: '講評未確認（仮得点保留）'
    },
    {
      title: 'UIワイヤーフレーム課題',
      contextLabel: 'インタラクション設計論',
      dateLabel: '得点：91 / 100点',
      urgency: 'done',
      statusLabel: '講評確認済み',
      description: '「階層整理と視線誘導が明快です」との高評価コメントが付与されています．公開および実績登録区分を選びます．',
      settingLabel: '成果物ポートフォリオ扱い',
      options: ['個人履歴のみに非公開保管', '学科ポートフォリオへ正式編入', '授業内模範解答として匿名公開', '改訂版のアップロード予約'],
      currentOption: '個人履歴のみに非公開保管'
    },
    {
      title: '心理物理測定法レポート',
      contextLabel: '認知心理学概論',
      dateLabel: '得点：84 / 100点',
      urgency: 'normal',
      statusLabel: '補足選択可',
      description: '外れ値除外基準の記述について補足コメントがあります．現行点数での確定か再提出枠利用かを選択してください．',
      settingLabel: '評価反映および再提出選択',
      options: ['保留（方針未確定）', '現行84点のまま成績反映を承認', '上限85点枠での再提出を希望', '統計補助指導室の面談を申込'],
      currentOption: '現行84点のまま成績反映を承認'
    },
    {
      title: '前処理パイプライン演習',
      contextLabel: '機械学習システム演習',
      dateLabel: '得点：88 / 100点',
      urgency: 'normal',
      statusLabel: '仮採点公開中',
      description: '欠損値補完と標準化の順序について講評が付いています．評価内訳の確認確定ステータスを更新してください．',
      settingLabel: '評価内訳の承認ステータス',
      options: ['未承認（確認中）', 'コード評価点を確認し承認確定', '追加実験ベンチマーク点数を申請', '採点詳細ログの開示を請求'],
      currentOption: '未承認（確認中）'
    },
    {
      title: '先行研究レビュー課題',
      contextLabel: '研究倫理・論文執筆法',
      dateLabel: '得点：64 / 100点',
      urgency: 'urgent',
      statusLabel: '要修正・再提出可',
      description: '引用文献と実験条件の限界記述に追記が必要です．現状点数で確定するか改訂再提出へ進むか確定してください．',
      settingLabel: '再提出・追指導アクション確定',
      options: ['未決定（再提出準備中）', '改訂版再提出にエントリー確定', '参考文献照合の個別指導を申請', '現状64点のまま成績確定を承諾'],
      currentOption: '未決定（再提出準備中）'
    }
  ],
  alerts: [
    {
      title: '休講・試験室変更の緊急通知',
      contextLabel: '教務課システム',
      dateLabel: '重要度：高',
      urgency: 'urgent',
      statusLabel: '受信経路未見直し',
      description: '当日の講義休講や試験会場変更など，見落としが単位に影響する緊急連絡の受信・二重化設定です．',
      settingLabel: '緊急連絡の受信保証ポリシー',
      options: ['ポータル一覧表示のみ', '大学メールへ即時転送を許可', '未確認時SMS緊急再通知を有効化', '緊急以外の連絡へ一括統合'],
      currentOption: 'ポータル一覧表示のみ'
    },
    {
      title: '成績確定・進級判定の重要通知',
      contextLabel: '学務情報システム',
      dateLabel: '学期末対象',
      urgency: 'urgent',
      statusLabel: '要確認セキュリティ設定',
      description: '成績確定および履修修正期限の公式通知について，到達確認や保護者控えアドレスとの連動を指定します．',
      settingLabel: '重要学務通知の確認方式',
      options: ['ポータル標準掲示のみ', '大学メール＋既読確認要求つき', '本人メール＋緊急連絡先へ同時配信', '学期末まとめ一括通知のみ'],
      currentOption: 'ポータル標準掲示のみ'
    },
    {
      title: '二段階認証・不審アクセス検知通知',
      contextLabel: '情報セキュリティ室',
      dateLabel: '常時監視',
      urgency: 'normal',
      statusLabel: '標準保護',
      description: '普段と異なる端末からのログインやパスワード試行エラーが発生した際の自動遮断および警告通知設定です．',
      settingLabel: '不正検知時のセキュリティ動作',
      options: ['アクセスログ記録のみ', '即座にログイン一時ロック＋SMS警告', '認証アプリ承認＋メール警告', '週1回の履歴ダイジェストで確認'],
      currentOption: 'アクセスログ記録のみ'
    },
    {
      title: '課題差し戻し・教員コメント通知',
      contextLabel: '課題採点モジュール',
      dateLabel: '提出後対象',
      urgency: 'normal',
      statusLabel: '運用中',
      description: '提出済みレポートの不備による差し戻しや再提出期限設定を伝える教員コメントの通知経路を指定します．',
      settingLabel: '差し戻し通知の優先伝達設定',
      options: ['マイページ受信箱のみ', '大学メールへ即日転送', 'スマホプッシュ＋メール二重通知', '教員メッセージは通知オフ'],
      currentOption: 'マイページ受信箱のみ'
    },
    {
      title: '卒業要件・単位不足アラート設定',
      contextLabel: '履修判定エンジン',
      dateLabel: '年次チェック',
      urgency: 'done',
      statusLabel: '登録済み',
      description: '必修単位の未修得リスクや卒業研究着手条件の不足が検知された際の警告発報モードを設定します．',
      settingLabel: '単位判定アラートの発報レベル',
      options: ['学期開始時のみ表示', '必修単位リスク時に即時警告', '指導教員へも要相談ステータス共有', '自動判定アラートを非表示'],
      currentOption: '学期開始時のみ表示'
    }
  ]
};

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

  const archiveSource =
    domain === mission.domain
      ? activeItems.find(item => item.id === mission.targetItemId) ?? activeItems[0]
      : activeItems[0];

  const archiveItem: WorkItem = {
    id: `${archiveSource.id}-archive-2025`,
    domain,
    title: `${archiveSource.title}（2025年度）`,
    contextLabel: archiveSource.contextLabel,
    statusLabel: '2025年度・受付終了',
    urgency: 'archive',
    dateLabel: '前年度記録',
    description:
      'この項目は2025年度の終了済み記録です．設定の変更や更新はできません．一覧へ戻って2026年度後期の項目を選択してください．',
    isArchived: true,
    settingLabel: archiveSource.settingLabel,
    options: [],
    currentOption: '変更不可'
  };

  return shuffleWithRng([...activeItems, archiveItem], rng);
}

/**
 * バイアス防止ルール：非対象領域を開いているときに「2025年度アーカイブ」を誤って優先強調しないよう，
 * 候補抽出は必ず isArchived === false の現行項目からのみ行う．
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

export function buildMissionForSlot(seedKey: string, slotIndex: number): TaskMission {
  const domains: DomainAreaId[] = ['submissions', 'courses', 'evaluations', 'announcements', 'alerts'];
  const rng = seededRandom(`${seedKey}-slot-${slotIndex}`);
  const domain = domains[slotIndex % domains.length];
  const pool = DOMAIN_POOL[domain];

  const candidateIdx = Math.floor(slotIndex / domains.length + rng() * pool.length) % pool.length;
  const tpl = pool[candidateIdx];
  const targetItemId = `${domain}-2026-${candidateIdx}`;
  const decoyIdx = (candidateIdx + 1) % pool.length;
  const decoyItemId = `${domain}-2026-${decoyIdx}`;

  const alternatives = tpl.options.filter(opt => opt !== tpl.currentOption);
  const targetOption = alternatives[Math.floor(rng() * alternatives.length)] ?? tpl.options[1];

  const domainWordMap: Record<DomainAreaId, string> = {
    announcements: '「教務連絡」',
    courses: '「受講科目」',
    submissions: '「提出物・課題」',
    evaluations: '「成績・講評」',
    alerts: '「通知受信」'
  };

  return {
    id: `mission-${slotIndex}-${domain}-${candidateIdx}`,
    domain,
    targetItemId,
    targetTitle: tpl.title,
    decoyItemId,
    settingLabel: tpl.settingLabel,
    targetOption,
    shortGoal: `${tpl.title} → 「${targetOption}」`,
    fullInstruction: `${domainWordMap[domain]}にある2026年度の「${tpl.title}」を開き，${tpl.settingLabel}を「${targetOption}」へ変更して保存してください．`
  };
}
