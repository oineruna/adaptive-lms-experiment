import type { DomainAreaId, TargetRowZone, TaskMission, TaskType, WorkItem } from '../types/experiment';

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
      title: '定期試験案内',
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
      title: 'サーバ説明会',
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
      title: '研究室面談枠',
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
      title: '図書館講習会',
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
      title: '安全利用講習',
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
      title: '奨学金相談会',
      contextLabel: '学生支援',
      dateLabel: '金曜 16:30',
      urgency: 'normal',
      statusLabel: '受付中',
      description: '次年度給付奨学金の継続手続きに関する個別相談枠です．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    },
    {
      title: '進路支援面談',
      contextLabel: 'キャリア課',
      dateLabel: '月曜 16:00',
      urgency: 'normal',
      statusLabel: '受付中',
      description: '進路希望調査および個別面談の日程調整に関する案内です．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    },
    {
      title: '留学手続き会',
      contextLabel: '国際交流課',
      dateLabel: '火曜 14:30',
      urgency: 'normal',
      statusLabel: '案内中',
      description: '短期海外研修および交換留学の申請手続き説明会です．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    },
    {
      title: '健康診断案内',
      contextLabel: '保健管理室',
      dateLabel: '水曜 10:00',
      urgency: 'urgent',
      statusLabel: '必須案内',
      description: '年次定期健康診断の受診枠および持参物の案内ページです．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    },
    {
      title: '学内設備点検',
      contextLabel: '施設管理課',
      dateLabel: '木曜 15:30',
      urgency: 'done',
      statusLabel: '案内中',
      description: '講義棟および演習室の空調・電源点検に伴う利用案内です．',
      settingLabel: '参加・確認',
      options: ['未回答', '参加を申し込む', '欠席で回答する', '既読にする'],
      currentOption: '未回答'
    }
  ],
  courses: [
    {
      title: '統計データ論',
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
      title: 'UI設計特論',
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
      title: '認知心理学論',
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
    },
    {
      title: '画像認識特論',
      contextLabel: '伊藤 教授',
      dateLabel: '月曜 4限',
      urgency: 'normal',
      statusLabel: '履修受付中',
      description: '畳み込みモデルと特徴抽出の理論・実装を扱う講義です．',
      settingLabel: '履修登録',
      options: ['未登録', '履修を登録する', '履修を取り消す', 'お気に入りに追加'],
      currentOption: '未登録'
    },
    {
      title: '人間工学基礎',
      contextLabel: '渡辺 准教授',
      dateLabel: '火曜 3限',
      urgency: 'normal',
      statusLabel: '履修受付中',
      description: '操作負荷・視認性・反応時間計測の基礎を学ぶ科目です．',
      settingLabel: '履修登録',
      options: ['未登録', '履修を登録する', '履修を取り消す', 'お気に入りに追加'],
      currentOption: '未登録'
    },
    {
      title: '自然言語処理',
      contextLabel: '小林 教授',
      dateLabel: '水曜 1限',
      urgency: 'normal',
      statusLabel: '履修受付中',
      description: '言語モデルと文書検索・評価指標を実践的に学ぶ講義です．',
      settingLabel: '履修登録',
      options: ['未登録', '履修を登録する', '履修を取り消す', 'お気に入りに追加'],
      currentOption: '未登録'
    },
    {
      title: '分散処理演習',
      contextLabel: '加藤 准教授',
      dateLabel: '木曜 4限',
      urgency: 'done',
      statusLabel: '履修受付中',
      description: '並列計算基盤の設計と耐障害性検証を行う演習科目です．',
      settingLabel: '履修登録',
      options: ['未登録', '履修を登録する', '履修を取り消す', 'お気に入りに追加'],
      currentOption: '未登録'
    }
  ],
  submissions: [
    {
      title: '回帰分析課題',
      contextLabel: '統計データ論',
      dateLabel: '明日 18:00',
      urgency: 'urgent',
      statusLabel: '未提出',
      description: '重回帰モデルと残差診断図のレポート提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: 'UI評価課題',
      contextLabel: 'UI設計特論',
      dateLabel: '2日後',
      urgency: 'urgent',
      statusLabel: '未提出',
      description: '操作問題点5件と重大度評価表の提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: '探索実験報告',
      contextLabel: '認知心理学論',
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
      title: '倫理確認提出',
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
      title: 'ゼミ発表資料',
      contextLabel: '情報工学ゼミ',
      dateLabel: '10日後',
      urgency: 'normal',
      statusLabel: '未提出',
      description: '中間発表会で使用するスライドPDFの提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: '画像分類報告',
      contextLabel: '画像認識特論',
      dateLabel: '4日後',
      urgency: 'normal',
      statusLabel: '未提出',
      description: '分類精度の比較表と混同行列の分析レポート提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: '人間工学調査',
      contextLabel: '人間工学基礎',
      dateLabel: '6日後',
      urgency: 'normal',
      statusLabel: '下書き',
      description: '操作時間計測と主観アンケート集計の提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: '言語解析課題',
      contextLabel: '自然言語処理',
      dateLabel: '8日後',
      urgency: 'normal',
      statusLabel: '未提出',
      description: '形態素解析と語彙統計スクリプトの提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    },
    {
      title: '並列計算提出',
      contextLabel: '分散処理演習',
      dateLabel: '12日後',
      urgency: 'done',
      statusLabel: '提出確認中',
      description: '分散実行ベンチマーク結果ログの提出ページです．',
      settingLabel: '提出操作',
      options: ['未提出', '提出する', 'ファイルを差し替える', '提出を取り消す'],
      currentOption: '未提出'
    }
  ],
  evaluations: [
    {
      title: '分散分析試験',
      contextLabel: '統計データ論',
      dateLabel: '78点',
      urgency: 'normal',
      statusLabel: '採点済',
      description: '小テストの採点結果と教員コメントが公開されています．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '画面設計課題',
      contextLabel: 'UI設計特論',
      dateLabel: '91点',
      urgency: 'done',
      statusLabel: '採点済',
      description: '画面設計ワイヤーフレームの評価結果とコメントです．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '心理測定報告',
      contextLabel: '認知心理学論',
      dateLabel: '84点',
      urgency: 'normal',
      statusLabel: '採点済',
      description: '外れ値処理と統計記述の評価結果とコメントです．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '前処理の演習',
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
      title: '文献調査課題',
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
      title: '開発の振返り',
      contextLabel: 'ソフト演習',
      dateLabel: '95点',
      urgency: 'done',
      statusLabel: '採点済',
      description: 'チームスプリント評価と教員講評の結果です．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '画像認識試験',
      contextLabel: '画像認識特論',
      dateLabel: '74点',
      urgency: 'normal',
      statusLabel: '採点済',
      description: '中間確認テストの採点結果と教員コメントです．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '人間工学評価',
      contextLabel: '人間工学基礎',
      dateLabel: '82点',
      urgency: 'normal',
      statusLabel: '採点済',
      description: '実験計画レポートの評価結果とコメントです．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '言語処理評価',
      contextLabel: '自然言語処理',
      dateLabel: '69点',
      urgency: 'normal',
      statusLabel: '採点済',
      description: '文書分類演習の採点結果と教員講評です．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    },
    {
      title: '分散設計試験',
      contextLabel: '分散処理演習',
      dateLabel: '93点',
      urgency: 'done',
      statusLabel: '採点済',
      description: 'システム設計演習の採点結果とコメントです．',
      settingLabel: '確認・問い合わせ',
      options: ['未確認', '講評を確認済みにする', '再提出を申し込む', '採点について質問する'],
      currentOption: '未確認'
    }
  ],
  alerts: [
    {
      title: '休講変更通知',
      contextLabel: '教務システム',
      dateLabel: '08:00 配信',
      urgency: 'urgent',
      statusLabel: '設定確認',
      description: '当日の休講や試験会場変更の通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '成績公開通知',
      contextLabel: '学務システム',
      dateLabel: '09:30 配信',
      urgency: 'urgent',
      statusLabel: '設定確認',
      description: '成績公開や履修修正期限の通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '認証検知通知',
      contextLabel: 'セキュリティ室',
      dateLabel: '11:00 配信',
      urgency: 'urgent',
      statusLabel: '設定確認',
      description: '学外端末からのログイン検知時の通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '課題差戻通知',
      contextLabel: '採点モジュール',
      dateLabel: '12:30 配信',
      urgency: 'normal',
      statusLabel: '設定確認',
      description: '提出済み課題への教員コメント通知の設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '単位不足通知',
      contextLabel: '履修判定',
      dateLabel: '15:00 配信',
      urgency: 'normal',
      statusLabel: '設定確認',
      description: '卒業要件の自動判定結果の通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '設備利用通知',
      contextLabel: '施設管理',
      dateLabel: '17:00 配信',
      urgency: 'done',
      statusLabel: '設定確認',
      description: '計算ノードの予約時間・終了前通知の設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '補講日程通知',
      contextLabel: '教務システム',
      dateLabel: '19:00 配信',
      urgency: 'normal',
      statusLabel: '設定確認',
      description: '休講に伴う補講日時の決定通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '奨学振込通知',
      contextLabel: '学生支援室',
      dateLabel: '21:00 配信',
      urgency: 'normal',
      statusLabel: '設定確認',
      description: '奨学金振込予定および継続書類の通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '試験座席通知',
      contextLabel: '試験運営課',
      dateLabel: '22:00 配信',
      urgency: 'urgent',
      statusLabel: '設定確認',
      description: '定期試験の教室・座席指定の公開通知設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    },
    {
      title: '図書返却通知',
      contextLabel: '附属図書館',
      dateLabel: '23:00 配信',
      urgency: 'done',
      statusLabel: '設定確認',
      description: '貸出図書の返却期限リマインダー設定ページです．',
      settingLabel: '通知の受け取り方',
      options: ['オフ', 'メールで受け取る', '画面内のみ表示', '重要のみ通知'],
      currentOption: 'オフ'
    }
  ]
};

export const ITEMS_PER_DOMAIN = 8;

const COMPARE_SCORES_LOW = ['54点', '63点', '68点', '72点', '76点', '80点', '84点', '90点'];
const COMPARE_SCORES_HIGH = ['98点', '61点', '65点', '70点', '74点', '78点', '82点', '88点'];
const COMPARE_DEADLINES_URGENT = ['明日 18:00', '2日後', '3日後', '4日後', '5日後', '6日後', '8日後', '10日後'];
const COMPARE_DEADLINES_LATEST = ['14日後', '明日 18:00', '2日後', '3日後', '4日後', '5日後', '7日後', '10日後'];
const COURSE_SLOTS = ['月曜 2限', '月曜 4限', '火曜 2限', '火曜 3限', '水曜 1限', '水曜 3限', '木曜 1限', '金曜 2限'];
const ANNOUNCE_SLOTS = ['月曜 13:00', '月曜 16:00', '火曜 10:30', '火曜 14:30', '水曜 10:00', '水曜 15:00', '木曜 11:00', '金曜 14:00'];
const ALERT_SLOTS = ['08:00 配信', '09:30 配信', '11:00 配信', '12:30 配信', '15:00 配信', '17:00 配信', '19:00 配信', '21:00 配信'];

function getActivePool(domain: DomainAreaId): SeedTemplate[] {
  return DOMAIN_POOL[domain].slice(0, ITEMS_PER_DOMAIN);
}

// 12ブロック（36問）で5領域がほぼ完全均等（7, 7, 7, 7, 8）かつ各ブロック内3領域すべて重複ゼロになる配分表
const BALANCED_BLOCK_DOMAINS: Array<{
  compare: DomainAreaId;
  slot: DomainAreaId;
  branch: DomainAreaId;
}> = [
  { compare: 'evaluations', slot: 'courses', branch: 'announcements' },
  { compare: 'submissions', slot: 'announcements', branch: 'alerts' },
  { compare: 'evaluations', slot: 'alerts', branch: 'courses' },
  { compare: 'submissions', slot: 'courses', branch: 'alerts' },
  { compare: 'evaluations', slot: 'announcements', branch: 'courses' },
  { compare: 'submissions', slot: 'alerts', branch: 'announcements' },
  { compare: 'evaluations', slot: 'courses', branch: 'alerts' },
  { compare: 'submissions', slot: 'announcements', branch: 'evaluations' },
  { compare: 'evaluations', slot: 'alerts', branch: 'submissions' },
  { compare: 'submissions', slot: 'courses', branch: 'announcements' },
  { compare: 'evaluations', slot: 'announcements', branch: 'alerts' },
  { compare: 'submissions', slot: 'alerts', branch: 'courses' }
];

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
  const pool = getActivePool(domain);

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
      const slotPool =
        domain === 'courses'
          ? COURSE_SLOTS
          : domain === 'announcements'
            ? ANNOUNCE_SLOTS
            : ALERT_SLOTS;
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
            : domain === 'announcements'
              ? targetVerdict.includes('参加')
                ? '案内：内容の確認のみで完了します．「既読にする」を選んで保存してください．'
                : '案内：出席確認が必要です．「参加を申し込む」を選んで保存してください．'
              : domain === 'courses'
                ? targetVerdict.includes('履修を登録')
                  ? '履修案内：候補保存のみです．「お気に入りに追加」を選んで保存してください．'
                  : '履修案内：必修対象科目です．「履修を登録する」を選んで保存してください．'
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

    // S2: 正解選択肢のボタン位置を 3×3 ラテン方格スロット（1, 2, 3）へ厳密統制
    // 同一領域の全8項目へ同一順列を適用し，並び順の差異から正解項目が推測されるリークも防ぐ
    if (mission.targetOptionSlot && activeItems.length > 0) {
      const baseOptions = activeItems[0].options;
      if (baseOptions.length >= 4 && baseOptions.includes(mission.targetOption)) {
        const head = baseOptions[0];
        const nonTargetRest = shuffleWithRng(
          baseOptions.slice(1).filter(o => o !== mission.targetOption),
          rng
        );
        const arranged = [head, ...nonTargetRest];
        const insertIdx = Math.min(Math.max(1, mission.targetOptionSlot), arranged.length);
        arranged.splice(insertIdx, 0, mission.targetOption);
        activeItems.forEach(item => {
          item.options = [...arranged];
        });
      }
    }
  }

  const shuffled = shuffleWithRng(activeItems, rng);

  // 正解行位置の 3 ゾーン（上 1-3 / 中 4-5 / 下 6-8）ラテン方格統制
  if (domain === mission.domain && mission.targetRowZone && shuffled.length >= 8) {
    const zoneIndices: Record<TargetRowZone, number[]> = {
      top: [0, 1, 2],
      mid: [3, 4],
      bottom: [5, 6, 7]
    };
    const slots = zoneIndices[mission.targetRowZone];
    const desiredIdx = slots[Math.floor(rng() * slots.length)];
    const currentIdx = shuffled.findIndex(i => i.id === mission.targetItemId);
    if (currentIdx >= 0 && currentIdx !== desiredIdx) {
      [shuffled[currentIdx], shuffled[desiredIdx]] = [shuffled[desiredIdx], shuffled[currentIdx]];
    }
  }

  return shuffled;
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
  forcedTaskType?: TaskType,
  forcedRowZone?: TargetRowZone,
  domainScheduleOffset = 0,
  explicitBlockScheduleIndex?: number,
  forcedOptionSlot?: 1 | 2 | 3
): TaskMission {
  const rng = seededRandom(`${seedKey}-mixA-v2-slot-${slotIndex}`);
  const cycleTypes: TaskType[] = ['compare-pick', 'slot-match', 'open-branch'];
  const taskType: TaskType = forcedTaskType ?? cycleTypes[slotIndex % 3];

  const baseBlockIdx =
    typeof explicitBlockScheduleIndex === 'number'
      ? Math.max(0, explicitBlockScheduleIndex)
      : Math.floor(slotIndex / 3);
  const scheduleIdx =
    (baseBlockIdx + Math.max(0, domainScheduleOffset)) %
    BALANCED_BLOCK_DOMAINS.length;
  const blockSchedule = BALANCED_BLOCK_DOMAINS[scheduleIdx];

  if (taskType === 'compare-pick') {
    const domain: DomainAreaId = blockSchedule.compare;
    const useEvaluations = domain === 'evaluations';
    const pool = getActivePool(domain);
    const candidateIdx = Math.floor(rng() * pool.length);
    const decoyIdx = (candidateIdx + 1 + Math.floor(rng() * (pool.length - 1))) % pool.length;
    const tpl = pool[candidateIdx];
    const targetItemId = `${domain}-2026-${candidateIdx}`;
    const decoyItemId = `${domain}-2026-${decoyIdx}`;

    if (useEvaluations) {
      const pickLowest = rng() < 0.5;
      const targetOption = pickLowest ? '再提出を申し込む' : '講評を確認済みにする';
      const targetDateLabel = pickLowest ? COMPARE_SCORES_LOW[0] : COMPARE_SCORES_HIGH[0];
      const shortGoal = pickLowest
        ? '【一番低い点数】の項目 →「再提出を申し込む」'
        : '【一番高い点数】の項目 →「講評を確認済みにする」';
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
        targetRowZone: forcedRowZone,
        targetOptionSlot: forcedOptionSlot,
        cueBadge: '点数を見比べて選択',
        shortGoal,
        fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
      };
    }

    const pickUrgent = rng() < 0.5;
    const targetOption = pickUrgent ? '提出する' : 'ファイルを差し替える';
    const targetDateLabel = pickUrgent ? COMPARE_DEADLINES_URGENT[0] : COMPARE_DEADLINES_LATEST[0];
    const shortGoal = pickUrgent
      ? '【一番近い締切】の項目 →「提出する」'
      : '【一番遅い締切】の項目 →「ファイルを差し替える」';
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
      targetRowZone: forcedRowZone,
      targetOptionSlot: forcedOptionSlot,
      cueBadge: '締切を見比べて選択',
      shortGoal,
      fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
    };
  }

  if (taskType === 'slot-match') {
    const domain: DomainAreaId = blockSchedule.slot;
    const pool = getActivePool(domain);
    const slotPool =
      domain === 'courses'
        ? COURSE_SLOTS
        : domain === 'announcements'
          ? ANNOUNCE_SLOTS
          : ALERT_SLOTS;
    const candidateIdx = Math.floor(rng() * pool.length);
    const decoyIdx = (candidateIdx + 1 + Math.floor(rng() * (pool.length - 1))) % pool.length;
    const targetSlot = slotPool[Math.floor(rng() * slotPool.length)];
    const tpl = pool[candidateIdx];
    const targetItemId = `${domain}-2026-${candidateIdx}`;
    const decoyItemId = `${domain}-2026-${decoyIdx}`;
    const targetOption =
      domain === 'courses'
        ? '履修を登録する'
        : domain === 'announcements'
          ? '参加を申し込む'
          : 'メールで受け取る';
    const shortGoal = `【${targetSlot}】の項目 →「${targetOption}」`;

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
      targetRowZone: forcedRowZone,
      targetOptionSlot: forcedOptionSlot,
      cueBadge: `対象枠：${targetSlot}`,
      shortGoal,
      fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
    };
  }

  // open-branch（コメント確認：全5領域を対象に均等配分）
  const domain: DomainAreaId = blockSchedule.branch;
  const pool = getActivePool(domain);
  const candidateIdx = Math.floor(rng() * pool.length);
  const decoyIdx = (candidateIdx + 1 + Math.floor(rng() * (pool.length - 1))) % pool.length;
  const tpl = pool[candidateIdx];
  const targetItemId = `${domain}-2026-${candidateIdx}`;
  const decoyItemId = `${domain}-2026-${decoyIdx}`;
  const isBranchA = rng() < 0.5;
  const shortGoal = `【${tpl.title}】を開き，指示通りに保存`;

  if (domain === 'evaluations') {
    const targetOption = isBranchA ? '再提出を申し込む' : '講評を確認済みにする';
    const targetVerdict = isBranchA
      ? '教員コメント：一部修正が必要です．「再提出を申し込む」を選んで保存してください．'
      : '教員コメント：よく書けています．「講評を確認済みにする」を選んで保存してください．';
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
      targetRowZone: forcedRowZone,
      targetOptionSlot: forcedOptionSlot,
      cueBadge: '詳細の教員コメントを確認',
      shortGoal,
      fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
    };
  }

  if (domain === 'submissions') {
    const targetOption = isBranchA ? 'ファイルを差し替える' : '提出する';
    const targetVerdict = isBranchA
      ? '提出チェック：添付ファイルに不備があります．「ファイルを差し替える」を選んで保存してください．'
      : '提出チェック：ファイルを確認しました．「提出する」を選んで保存してください．';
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
      targetRowZone: forcedRowZone,
      targetOptionSlot: forcedOptionSlot,
      cueBadge: '詳細のチェック結果を確認',
      shortGoal,
      fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
    };
  }

  if (domain === 'announcements') {
    const targetOption = isBranchA ? '参加を申し込む' : '既読にする';
    const targetVerdict = isBranchA
      ? '案内：出席確認が必要です．「参加を申し込む」を選んで保存してください．'
      : '案内：内容の確認のみで完了します．「既読にする」を選んで保存してください．';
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
      targetRowZone: forcedRowZone,
      targetOptionSlot: forcedOptionSlot,
      cueBadge: '詳細の案内を確認',
      shortGoal,
      fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
    };
  }

  if (domain === 'courses') {
    const targetOption = isBranchA ? '履修を登録する' : 'お気に入りに追加';
    const targetVerdict = isBranchA
      ? '履修案内：必修対象科目です．「履修を登録する」を選んで保存してください．'
      : '履修案内：候補保存のみです．「お気に入りに追加」を選んで保存してください．';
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
      targetRowZone: forcedRowZone,
      targetOptionSlot: forcedOptionSlot,
      cueBadge: '詳細の履修案内を確認',
      shortGoal,
      fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
    };
  }

  const targetOption = isBranchA ? 'メールで受け取る' : '画面内のみ表示';
  const targetVerdict = isBranchA
    ? '案内：見落とし防止のため「メールで受け取る」を選んで保存してください．'
    : '案内：通常のシステム通知です．「画面内のみ表示」を選んで保存してください．';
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
    targetRowZone: forcedRowZone,
    targetOptionSlot: forcedOptionSlot,
    cueBadge: '詳細の案内を確認',
    shortGoal,
    fullInstruction: `${DOMAIN_SHORT_LABEL[domain]}で${shortGoal}`
  };
}
