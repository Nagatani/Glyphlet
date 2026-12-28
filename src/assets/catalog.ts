/** 収録アセットの分類・日本語名・検索タグ。ファイル名との対応はテストで検証している。 */

export const categories = [
  { id: 'navigation', label: 'ナビゲーション・矢印' },
  { id: 'action', label: 'アクション・編集' },
  { id: 'communication', label: 'コミュニケーション・通知' },
  { id: 'file', label: 'ファイル・メディア・開発' },
  { id: 'status', label: 'UI・ステータス' },
  { id: 'business', label: 'ビジネス・コマース・グラフ' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];

export interface IconMeta {
  name: string;
  category: CategoryId;
  label: string;
  tags: string[];
}

/** 1 行 = `name | 日本語名 | 空白区切りのタグ` */
const source: Record<CategoryId, string> = {
  navigation: `
    arrow-up | 上矢印 | うえ 上へ up top
    arrow-down | 下矢印 | した 下へ down bottom
    arrow-left | 左矢印 | ひだり 戻る 前へ left back previous
    arrow-right | 右矢印 | みぎ 進む 次へ right next forward
    arrow-up-right | 右上矢印 | ななめ 斜め 増加 diagonal
    chevron-up | 山形（上） | 閉じる 折りたたむ collapse caret
    chevron-down | 山形（下） | 開く 展開 ドロップダウン expand dropdown caret select
    chevron-left | 山形（左） | 戻る 前へ back previous caret
    chevron-right | 山形（右） | 進む 次へ next forward caret
    chevrons-up-down | 上下の山形 | 選択 並べ替え select sort combobox
    corner-down-left | 改行矢印 | エンター リターン 決定 返信 enter return reply
    menu | メニュー | ハンバーガー ナビ 一覧 hamburger navigation list
    home | ホーム | 家 トップ いえ house top
    compass | コンパス | 方位 探索 発見 explore discover safari
    external-link | 外部リンク | 別タブ 新しいウィンドウ open new tab window
    map-pin | 地図ピン | 場所 位置 住所 現在地 マップ location place address marker`,
  action: `
    copy | コピー | 複製 複写 クリップボード duplicate clipboard
    save | 保存 | セーブ フロッピー 記録 floppy disk store
    trash | ゴミ箱 | 削除 消す 破棄 delete remove bin discard
    search | 検索 | 探す 虫眼鏡 サーチ find magnifier lookup
    filter | フィルター | 絞り込み 抽出 じょうご funnel refine
    share | 共有 | シェア 拡散 公開 social nodes
    pencil | 鉛筆 | 編集 書く 変更 edit write modify rename
    plus | プラス | 追加 新規 作成 add new create
    minus | マイナス | 減らす 除く 最小化 subtract remove minimize
    x | バツ | 閉じる キャンセル 消す close cancel dismiss clear
    check | チェック | 完了 確認 選択 done confirm ok tick
    download | ダウンロード | 保存 取得 受信 save get import
    upload | アップロード | 送信 投稿 export send import
    refresh | 更新 | 再読み込み リロード 同期 reload sync rotate retry
    undo | 元に戻す | 取り消し アンドゥ 戻る revert back
    redo | やり直す | リドゥ 再実行 repeat forward
    link | リンク | 鎖 連結 接続 URL chain connect attach
    scissors | ハサミ | 切り取り カット 切る cut clip trim
    pin | 画びょう | 固定 ピン留め 留める fix stick pushpin
    sort | 並べ替え | ソート 順番 降順 order descending arrange
    more-horizontal | その他 | 三点 メニュー 詳細 もっと見る more menu ellipsis options`,
  communication: `
    bell | ベル | 通知 お知らせ 鈴 アラーム notification alarm alert
    bell-off | 通知オフ | ミュート 消音 サイレント 通知停止 mute silent notification
    volume-2 | 音量 | スピーカー 音 サウンド オーディオ speaker sound audio volume
    volume-x | ミュート | 消音 音なし 無音 mute silent sound off
    mail | メール | 封筒 手紙 受信 送信 email envelope letter
    message | メッセージ | 吹き出し チャット コメント chat comment bubble
    messages | 会話 | チャット やり取り 対話 相談 chat conversation discussion
    phone | 電話 | 通話 受話器 連絡 call telephone contact
    send | 送信 | 紙飛行機 送る 投稿 paper plane submit
    user | ユーザー | 人 アカウント プロフィール 個人 person account profile
    users | ユーザー（複数） | 人 チーム グループ メンバー people team group members
    at-sign | アットマーク | メンション 宛先 mention email address
    megaphone | メガホン | お知らせ 告知 宣伝 広報 announce marketing campaign
    inbox | 受信トレイ | 受信箱 トレー 収集 tray mailbox
    video | ビデオ | 動画 会議 録画 カメラ movie call meeting record
    smile | 笑顔 | 絵文字 顔 リアクション 満足 emoji face happy reaction`,
  file: `
    file | ファイル | 書類 文書 ページ document page paper
    file-text | テキストファイル | 書類 文書 記事 原稿 document article note
    folder | フォルダ | ディレクトリ 整理 フォルダー directory
    folder-open | 開いたフォルダ | ディレクトリ 開く フォルダー directory open
    image | 画像 | 写真 ピクチャ 風景 picture photo gallery
    camera | カメラ | 写真 撮影 photo shoot capture
    play | 再生 | 動画 開始 実行 start run video media
    music | 音楽 | 音符 曲 サウンド オーディオ note song audio sound
    code | コード | プログラム 開発 ソース タグ html programming develop
    braces | 波かっこ | JSON 変数 オブジェクト 中かっこ curly brackets object api
    terminal | ターミナル | 端末 コマンド コンソール CLI console shell prompt
    cloud | クラウド | 雲 くも サーバー 天気 weather hosting
    database | データベース | DB データ 保存 storage sql
    server | サーバー | ホスト インフラ ラック host infrastructure rack
    git-branch | Git ブランチ | 分岐 バージョン管理 version control fork
    bug | バグ | 虫 不具合 デバッグ debug issue insect
    cpu | CPU | チップ 処理 プロセッサ 半導体 chip processor hardware ai
    package | パッケージ | 箱 荷物 配送 ライブラリ box cube npm library delivery
    monitor | モニター | 画面 ディスプレイ パソコン display screen desktop computer
    globe | 地球 | 世界 言語 ウェブ インターネット world language web internet`,
  status: `
    check-circle | 成功 | 完了 正常 チェック success done complete valid
    alert-triangle | 警告 | 注意 危険 warning caution danger
    x-circle | エラー | 失敗 異常 閉じる error fail invalid
    info | 情報 | 案内 詳細 説明 information about detail
    help-circle | ヘルプ | 質問 疑問 はてな 不明 question support faq
    lock | ロック | 鍵 施錠 保護 非公開 secure private password
    unlock | ロック解除 | 鍵 解錠 公開 open access
    settings | 設定 | 歯車 環境設定 オプション gear cog preferences config
    sliders | 調整 | スライダー 設定 カスタマイズ adjust controls customize
    moon | 月 | ダークモード 夜 暗い つき dark mode night theme
    sun | 太陽 | ライトモード 昼 明るい 晴れ light mode day brightness theme
    eye | 目 | 表示 見る 閲覧 プレビュー view show visible preview
    eye-off | 目（オフ） | 非表示 隠す 見えない hide hidden invisible
    grid | グリッド | 一覧 格子 ダッシュボード dashboard layout apps
    loader | 読み込み中 | ローディング 処理中 待機 loading spinner progress
    shield-check | 盾とチェック | セキュリティ 保護 安全 認証 security protection safe verified
    star | 星 | お気に入り 評価 スター ほし favorite rating bookmark
    heart | ハート | いいね お気に入り 好き like love favorite
    clock | 時計 | 時間 時刻 履歴 予定 time history schedule
    power | 電源 | オン オフ 終了 ログアウト on off shutdown logout`,
  business: `
    cart | カート | 買い物かご 購入 ショッピング shopping buy checkout
    bag | ショッピングバッグ | 買い物袋 購入 店 shopping store purchase
    credit-card | クレジットカード | 支払い 決済 カード payment billing
    wallet | 財布 | ウォレット お金 残高 money balance payment
    receipt | レシート | 領収書 明細 請求書 invoice bill
    tag | タグ | 値札 価格 ラベル 札 price label
    gift | ギフト | プレゼント 贈り物 特典 present reward bonus
    bar-chart | 棒グラフ | 統計 分析 チャート statistics analytics graph
    line-chart | 折れ線グラフ | 推移 分析 チャート 統計 analytics graph trend
    pie-chart | 円グラフ | 割合 比率 チャート 統計 ratio share graph
    trending-up | 上昇傾向 | 成長 増加 トレンド growth increase rise
    trending-down | 下降傾向 | 減少 低下 トレンド decrease decline fall
    briefcase | ブリーフケース | 仕事 鞄 かばん 求人 work job portfolio
    building | ビル | 会社 企業 建物 オフィス company office enterprise
    calendar | カレンダー | 日付 予定 日程 スケジュール date schedule event
    yen | 円 | お金 通貨 料金 価格 コイン money currency jpy price coin
    truck | トラック | 配送 運送 出荷 車 delivery shipping logistics
    target | 目標 | 的 ターゲット 目的 ゴール goal aim focus`,
};

export const iconCatalog: IconMeta[] = categories.flatMap(({ id }) =>
  source[id]
    .trim()
    .split('\n')
    .map((row) => {
      const [name = '', label = '', tags = ''] = row.split('|').map((cell) => cell.trim());
      return { name, category: id, label, tags: tags.split(' ') };
    }),
);

export interface IllustrationMeta {
  name: string;
  label: string;
  description: string;
}

export const illustrationCatalog: IllustrationMeta[] = [
  { name: 'not-found', label: '404 Not Found', description: 'ページが見つからないとき' },
  { name: 'empty-state', label: 'データなし', description: '一覧にまだ何もないとき' },
  { name: 'no-results', label: '検索結果ゼロ', description: '条件に合うものがないとき' },
  { name: 'upload-complete', label: 'アップロード完了', description: '送信や保存が終わったとき' },
  { name: 'maintenance', label: 'メンテナンス中', description: 'サービスを一時停止しているとき' },
  { name: 'error', label: 'エラー発生', description: '予期しない問題が起きたとき' },
  { name: 'welcome', label: 'オンボーディング歓迎', description: 'はじめて使う人を迎えるとき' },
  { name: 'notifications-off', label: '通知オフ', description: '通知を止めているとき' },
  { name: 'teamwork', label: 'チーム協業', description: 'メンバー招待や共同作業の案内に' },
  { name: 'security', label: 'セキュリティ保護', description: '認証や安全性の説明に' },
];
