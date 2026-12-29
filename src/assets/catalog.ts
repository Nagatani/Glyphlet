/** 収録アセットの分類・日本語名・検索タグ。ファイル名との対応はテストで検証している。 */

export const categories = [
  { id: 'navigation', label: 'ナビゲーション・矢印' },
  { id: 'action', label: 'アクション・編集' },
  { id: 'editor', label: '文章・レイアウト' },
  { id: 'communication', label: 'コミュニケーション・通知' },
  { id: 'media', label: '音声・映像・再生' },
  { id: 'file', label: 'ファイル・開発・機器' },
  { id: 'status', label: 'UI・ステータス' },
  { id: 'business', label: 'ビジネス・コマース・グラフ' },
  { id: 'place', label: '場所・乗り物・暮らし' },
  { id: 'nature', label: '天気・自然' },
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
    map-pin | 地図ピン | 場所 位置 住所 現在地 マップ location place address marker
    arrow-up-left | 左上矢印 | ななめ 斜め 戻す diagonal
    arrow-down-left | 左下矢印 | ななめ 斜め 受信 着信 diagonal incoming
    arrow-down-right | 右下矢印 | ななめ 斜め 減少 diagonal
    arrow-left-right | 左右矢印 | 交換 入れ替え 双方向 振替 swap exchange transfer
    arrow-up-down | 上下矢印 | 入れ替え 並べ替え 双方向 swap vertical sort
    arrow-up-circle | 丸囲みの上矢印 | 上へ トップへ戻る up top circle
    arrow-down-circle | 丸囲みの下矢印 | 下へ 続きを読む down circle
    arrow-left-circle | 丸囲みの左矢印 | 戻る 前へ left back circle
    arrow-right-circle | 丸囲みの右矢印 | 進む 次へ right next circle
    corner-up-left | 左へ折れる矢印 | 返信 戻る 曲がる reply turn
    corner-up-right | 右へ折れる矢印 | 転送 進む 曲がる forward turn
    corner-down-right | 下から右へ折れる矢印 | 入れ子 子項目 階層 nested child
    chevrons-up | 二重の山形（上） | 先頭へ 一番上 折りたたむ first top collapse
    chevrons-down | 二重の山形（下） | 末尾へ 一番下 展開 last bottom expand
    chevrons-left | 二重の山形（左） | 最初へ 先頭ページ 閉じる first previous collapse
    chevrons-right | 二重の山形（右） | 最後へ 最終ページ 開く last next expand
    more-vertical | その他（縦） | 三点 メニュー ケバブ 詳細 more menu kebab options
    log-in | ログイン | サインイン 入る 入室 sign in enter
    log-out | ログアウト | サインアウト 出る 退室 sign out exit leave
    map | 地図 | マップ 案内 経路 折りたたみ route guide
    navigation | ナビゲーション | 現在地 方向 案内 ルート direction gps location`,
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
    more-horizontal | その他 | 三点 メニュー 詳細 もっと見る more menu ellipsis options
    plus-circle | 丸囲みのプラス | 追加 新規 作成 add new create
    minus-circle | 丸囲みのマイナス | 削除 除く 取り消し remove subtract
    rotate-cw | 右回転 | 回す 時計回り 再試行 rotate clockwise retry
    rotate-ccw | 左回転 | 回す 反時計回り リセット rotate counterclockwise reset
    zoom-in | 拡大 | ズームイン 大きく 虫眼鏡 magnify enlarge
    zoom-out | 縮小 | ズームアウト 小さく 虫眼鏡 shrink reduce
    maximize | 最大化 | 全画面 拡大 フルスクリーン fullscreen expand
    minimize | 縮小表示 | 全画面解除 元のサイズ 折りたたむ exit fullscreen shrink
    move | 移動 | 動かす ドラッグ 四方向 drag pan arrows
    crop | 切り抜き | トリミング 画像編集 trim cut image
    wand | 魔法の杖 | 自動補正 自動化 AI 生成 magic auto generate
    palette | パレット | 色 絵の具 テーマ デザイン color paint theme
    eraser | 消しゴム | 消す 書式解除 削除 erase clear rubber
    ruler | 定規 | ものさし 寸法 長さ 測る measure scale size
    wrench | レンチ | 修理 工具 スパナ メンテナンス tool repair fix
    paperclip | クリップ | 添付 ファイル添付 attach attachment
    clipboard | クリップボード | 貼り付け ペースト paste board
    clipboard-check | クリップボード（完了） | 点検 提出 済み done task inspection
    clipboard-list | クリップボード（一覧） | 記録 アンケート タスク report survey todo
    printer | プリンター | 印刷 出力 紙 print output
    archive | アーカイブ | 保管 書庫 しまう box store
    key | キー | 鍵 かぎ パスワード 権限 password access api`,
  editor: `
    bold | 太字 | ボールド 強調 文字 書式 strong text format
    italic | 斜体 | イタリック 文字 書式 text format
    underline | 下線 | アンダーライン 文字 書式 text format
    type | 文字 | フォント テキスト 書体 見出し font text heading
    quote | 引用 | 引用符 コメント 抜粋 blockquote citation
    align-left | 左揃え | 文字揃え 段落 書式 text paragraph
    align-center | 中央揃え | 文字揃え センタリング 段落 書式 text center
    align-right | 右揃え | 文字揃え 段落 書式 text paragraph
    list | 箇条書き | リスト 一覧 項目 bullet items
    list-ordered | 番号付きリスト | 順序 手順 番号 numbered steps
    list-check | チェックリスト | やること 確認項目 タスク todo task checklist
    table | 表 | テーブル スプレッドシート 行列 spreadsheet cells
    columns | 段組み | カラム 分割 レイアウト 二列 layout split
    sidebar | サイドバー | 側面 パネル レイアウト panel layout
    layers | レイヤー | 重なり 階層 積み重ね stack level`,
  communication: `
    bell | ベル | 通知 お知らせ 鈴 アラーム notification alarm alert
    bell-off | 通知オフ | ミュート 消音 サイレント 通知停止 mute silent notification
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
    smile | 笑顔 | 絵文字 顔 リアクション 満足 emoji face happy reaction
    mail-open | 開いたメール | 開封 既読 封筒 手紙 read envelope letter
    message-text | 本文のあるメッセージ | 吹き出し 文章 コメント chat comment text
    message-plus | メッセージを追加 | 吹き出し 新規投稿 コメント new chat comment
    message-question | 質問メッセージ | 吹き出し 問い合わせ 疑問 question faq inquiry
    user-plus | ユーザー追加 | 招待 フォロー 友達申請 invite follow add
    user-minus | ユーザー削除 | 退会 フォロー解除 除名 unfollow remove
    user-check | ユーザー承認 | フォロー中 認証済み 出席 following approved verified
    user-x | ユーザー拒否 | ブロック 利用停止 欠席 block reject
    user-circle | プロフィール | アバター アカウント 顔写真 avatar account profile
    id-card | 身分証 | 社員証 名札 会員証 免許証 badge identity license
    thumbs-up | 高評価 | いいね 賛成 親指 like good approve
    thumbs-down | 低評価 | よくない 反対 親指 dislike bad reject
    frown | 困り顔 | 絵文字 悲しい 不満 残念 sad unhappy emoji
    meh | 普通の顔 | 絵文字 無表情 どちらでもない neutral emoji
    newspaper | 新聞 | ニュース 記事 報道 news article press
    languages | 言語 | 翻訳 多言語 外国語 translate language i18n
    rss | RSS | フィード 購読 更新情報 feed subscribe
    broadcast | 配信 | 放送 ライブ 生中継 電波 live stream signal`,
  media: `
    pause | 一時停止 | ポーズ 休止 中断 hold break
    stop | 停止 | 止める 終了 ストップ end halt
    play-circle | 丸囲みの再生 | 動画 開始 実行 start video
    pause-circle | 丸囲みの一時停止 | ポーズ 中断 休止 hold
    stop-circle | 丸囲みの停止 | 止める 録画停止 終了 end
    skip-forward | 次の曲 | スキップ 次へ 送り next track
    skip-back | 前の曲 | スキップ 前へ 戻し previous track
    fast-forward | 早送り | 倍速 先へ 進める speed forward
    rewind | 巻き戻し | 早戻し 前へ 戻す back
    repeat | 繰り返し | リピート ループ 反復 loop cycle
    shuffle | シャッフル | ランダム 順不同 混ぜる random mix
    volume-1 | 音量（小） | スピーカー 音 小さく quiet speaker sound
    mic | マイク | 録音 音声入力 話す microphone record voice
    mic-off | マイク（オフ） | 消音 録音停止 無音 mute microphone
    headphones | ヘッドホン | 音楽 聴く イヤホン サポート audio listen support
    video-off | ビデオ（オフ） | カメラ停止 映像なし 会議 camera disabled
    gamepad | ゲームパッド | ゲーム コントローラー 遊び game controller play
    play | 再生 | 動画 開始 実行 start run video media
    music | 音楽 | 音符 曲 サウンド オーディオ note song audio sound
    image | 画像 | 写真 ピクチャ 風景 picture photo gallery
    camera | カメラ | 写真 撮影 photo shoot capture
    volume-2 | 音量 | スピーカー 音 サウンド オーディオ speaker sound audio volume
    volume-x | ミュート | 消音 音なし 無音 mute silent sound off
    video | ビデオ | 動画 会議 録画 カメラ movie call meeting record`,
  file: `
    file | ファイル | 書類 文書 ページ document page paper
    file-text | テキストファイル | 書類 文書 記事 原稿 document article note
    folder | フォルダ | ディレクトリ 整理 フォルダー directory
    folder-open | 開いたフォルダ | ディレクトリ 開く フォルダー directory open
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
    globe | 地球 | 世界 言語 ウェブ インターネット world language web internet
    file-plus | ファイル追加 | 新規作成 書類 文書 new document add
    file-minus | ファイル除外 | 削除 書類 文書 remove document
    file-check | ファイル確認済み | 承認 提出済み 書類 approved document done
    file-x | ファイル却下 | 削除 無効 書類 rejected document delete
    file-code | ソースファイル | コード プログラム 開発 source script html
    folder-plus | フォルダ追加 | 新規作成 ディレクトリ new directory add
    folder-minus | フォルダ除外 | 削除 ディレクトリ remove directory
    folder-check | フォルダ確認済み | 完了 ディレクトリ done directory
    folder-x | フォルダ削除 | 消す 無効 ディレクトリ delete directory
    cloud-upload | クラウドへアップロード | 送信 同期 バックアップ upload sync backup
    cloud-download | クラウドからダウンロード | 取得 同期 復元 download sync restore
    cloud-check | クラウド同期済み | 保存済み 完了 synced saved
    cloud-off | クラウド（オフ） | オフライン 未接続 同期停止 offline disconnected
    git-commit | Git コミット | 記録 履歴 バージョン管理 version control history
    git-merge | Git マージ | 統合 結合 バージョン管理 version control combine
    git-pull-request | プルリクエスト | レビュー 変更提案 バージョン管理 version control review pr
    bot | ボット | ロボット AI 自動応答 チャットボット robot assistant ai
    qr-code | QR コード | 二次元コード 読み取り スキャン scan barcode
    laptop | ノートパソコン | PC 端末 コンピューター computer notebook device
    smartphone | スマートフォン | スマホ 携帯電話 モバイル 端末 mobile phone device
    tablet | タブレット | 端末 モバイル 画面 device mobile
    keyboard | キーボード | 入力 タイピング ショートカット input typing shortcut
    mouse | マウス | クリック 入力 周辺機器 click device pointer
    hard-drive | ハードディスク | ストレージ 記憶装置 容量 保存 storage disk ssd
    plug | プラグ | 電源 接続 拡張機能 コンセント plugin connect electric
    wifi | Wi-Fi | 無線 接続 ネットワーク 電波 wireless network internet
    wifi-off | Wi-Fi（オフ） | 圏外 未接続 オフライン wireless offline disconnected
    bluetooth | Bluetooth | 無線 接続 ペアリング wireless pairing`,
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
    power | 電源 | オン オフ 終了 ログアウト on off shutdown logout
    alert-circle | 注意 | 警告 重要 エラー warning important error
    ban | 禁止 | 不可 ブロック 利用停止 forbidden block prohibited
    circle | 丸 | 円形 未選択 図形 shape radio empty
    square | 四角 | 正方形 未選択 図形 shape checkbox empty
    bookmark | ブックマーク | しおり 保存 お気に入り 後で読む save favorite read later
    flag | 旗 | フラグ 報告 目印 国 report mark milestone
    hourglass | 砂時計 | 待ち時間 処理中 残り時間 waiting pending
    timer | タイマー | ストップウォッチ 計測 制限時間 stopwatch countdown
    activity | アクティビティ | 活動 動き 波形 監視 pulse monitoring
    lightbulb | 電球 | ひらめき アイデア ヒント 照明 idea hint tip
    sparkles | きらめき | キラキラ 新機能 AI おすすめ new magic ai
    trophy | トロフィー | 優勝 達成 ランキング 賞 winner prize achievement
    award | 表彰 | メダル 認定 受賞 資格 medal badge certificate
    crown | 王冠 | 有料会員 一位 プレミアム 管理者 premium king vip
    puzzle | パズル | 拡張機能 部品 連携 アドオン extension plugin addon
    shield | 盾 | 保護 防御 セキュリティ security protection
    shield-x | 盾とバツ | 危険 保護なし 遮断 insecure blocked
    shield-alert | 盾と注意 | 警告 脆弱性 リスク warning vulnerability risk
    battery | バッテリー | 電池 満充電 残量 power charge full
    battery-low | バッテリー残量低下 | 電池切れ 要充電 残りわずか low power
    battery-charging | 充電中 | 電池 バッテリー 給電 charge power`,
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
    calendar | カレンダー | 日付 予定 日程 スケジュール date schedule event
    yen | 円 | お金 通貨 料金 価格 コイン money currency jpy price coin
    truck | トラック | 配送 運送 出荷 車 delivery shipping logistics
    target | 目標 | 的 ターゲット 目的 ゴール goal aim focus
    calendar-plus | 予定を追加 | カレンダー 新規予定 予約 add event schedule
    calendar-minus | 予定を削除 | カレンダー 取り消し 日程 remove event schedule
    calendar-check | 予定を確認済み | カレンダー 予約完了 出席 confirmed event booked
    calendar-x | 予定を中止 | カレンダー キャンセル 休業日 cancel event closed
    dollar | ドル | お金 通貨 料金 価格 money currency usd price
    euro | ユーロ | お金 通貨 料金 価格 money currency eur price
    pound | ポンド | お金 通貨 料金 価格 money currency gbp price
    percent | パーセント | 割合 割引 率 税 rate discount ratio
    coins | 硬貨 | コイン お金 小銭 ポイント money points change
    calculator | 電卓 | 計算 会計 見積もり calculate math accounting
    barcode | バーコード | 商品 読み取り 在庫 scan product sku
    ticket | チケット | 券 入場券 クーポン 切符 pass coupon event
    presentation | プレゼンテーション | 発表 スライド 会議 資料 slides pitch meeting
    gauge | ゲージ | 速度 性能 計器 メーター speed performance dashboard
    rocket | ロケット | 公開 起動 開始 スタートアップ launch deploy startup
    scale | 天秤 | 法律 比較 公平 裁判 law justice balance compare
    stamp | はんこ | 承認 印鑑 押印 決裁 approval seal`,
  place: `
    building | ビル | 会社 企業 建物 オフィス company office enterprise
    store | 店舗 | お店 ショップ 商店 shop market retail
    bank | 銀行 | 金融 振込 役所 finance institution government
    factory | 工場 | 製造 生産 産業 manufacturing industry
    graduation-cap | 学帽 | 学校 教育 卒業 学習 school education learning
    book | 本 | 書籍 辞書 マニュアル 読書 manual dictionary reading
    book-open | 開いた本 | 読書 教科書 ドキュメント 読む read docs guide
    car | 車 | 自動車 くるま 運転 駐車場 vehicle drive parking
    bus | バス | 乗り物 交通 路線 vehicle transit transport
    train | 電車 | 列車 鉄道 駅 乗り物 railway station transit
    plane | 飛行機 | 航空 旅行 空港 出張 flight travel airport
    ship | 船 | 海 フェリー 航海 輸送 boat ferry sea
    bicycle | 自転車 | サイクリング 駐輪場 乗り物 bike cycling
    coffee | コーヒー | カフェ 休憩 喫茶店 飲み物 cafe break drink
    utensils | 食器 | 食事 レストラン 飲食店 ランチ food restaurant meal
    heart-pulse | 心拍 | 健康 心臓 医療 バイタル health medical heartbeat
    pill | 薬 | くすり 錠剤 カプセル 医療 medicine drug capsule
    stethoscope | 聴診器 | 医者 診察 病院 医療 doctor medical clinic`,
  nature: `
    flame | 炎 | 火 人気 話題 熱い fire hot popular
    zap | 稲妻 | 電気 高速 雷 すばやい lightning fast electric
    droplet | しずく | 水 液体 湿度 水滴 water liquid humidity
    leaf | 葉 | 植物 エコ 自然 環境 plant eco green
    thermometer | 温度計 | 気温 体温 暑い temperature heat
    snowflake | 雪の結晶 | 冬 冷房 冷凍 寒い winter cold freeze
    umbrella | 傘 | 雨具 保険 梅雨 insurance protection rain
    wind | 風 | 強風 空気 送風 air breeze
    cloud-rain | 雨雲 | 雨 天気 くもり rain weather
    cloud-snow | 雪雲 | 雪 天気 冬 snow weather
    cloud-lightning | 雷雲 | 雷 嵐 天気 thunder storm weather`,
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
  { name: 'offline', label: 'オフライン', description: '通信が切れているとき' },
  { name: 'access-denied', label: 'アクセス権限なし', description: '見る権限がないとき。403 の画面にも' },
  { name: 'server-down', label: 'サーバー停止', description: 'サーバーが応答しないとき。500・503 の画面にも' },
  { name: 'session-expired', label: 'セッション切れ', description: '時間切れで再ログインが必要なとき' },
  { name: 'login', label: 'ログイン', description: 'ログインや会員登録の画面に' },
  { name: 'password-reset', label: 'パスワード再設定', description: 'パスワードを忘れたときの案内に' },
  { name: 'mail-sent', label: 'メール送信完了', description: '確認メールや問い合わせを送ったあとに' },
  { name: 'inbox-zero', label: 'すべて完了', description: '受信箱やタスクを片付け終えたとき' },
  { name: 'no-messages', label: 'メッセージなし', description: '会話やコメントがまだないとき' },
  { name: 'no-photos', label: '写真なし', description: '画像がまだ登録されていないとき' },
  { name: 'empty-cart', label: '空のカート', description: '買い物かごに何も入っていないとき' },
  { name: 'payment-success', label: '支払い完了', description: '決済や購入が終わったとき' },
  { name: 'order-shipped', label: '発送済み', description: '商品の発送や配達状況の案内に' },
  { name: 'schedule', label: '予定・予約', description: '予約の完了や、予定がないときの案内に' },
  { name: 'analytics', label: '分析レポート', description: '集計結果や、データがたまる前の案内に' },
  { name: 'documentation', label: 'ドキュメント', description: '使い方や学習用のページに' },
  { name: 'support', label: 'サポート窓口', description: '問い合わせやヘルプの案内に' },
  { name: 'feedback', label: '評価・感想', description: 'レビューやアンケートのお願いに' },
  { name: 'launch', label: '公開・開始', description: '新機能の公開や、近日公開の案内に' },
  { name: 'celebration', label: 'お祝い', description: '目標の達成や、記念の表示に' },
  { name: 'upgrade', label: 'プランの変更', description: '有料プランや上位機能の案内に' },
  { name: 'mobile-app', label: 'アプリの案内', description: 'スマートフォン版の紹介に' },
  { name: 'location', label: '場所・地図', description: '位置情報の許可や、店舗案内に' },
  { name: 'cookies', label: 'Cookie の同意', description: 'Cookie やプライバシーの案内に' },
];

export interface AnimationMeta extends IllustrationMeta {
  tags: string[];
}

/** SVG と CSS だけで動くアニメーション。 */
export const animationCatalog: AnimationMeta[] = [
  { name: 'loader-ring', label: '読み込み中（輪）', description: '短い待ち時間に。ボタンの中でも使える', tags: ['スピナー', '回転', '待機', 'spinner'] },
  { name: 'loader-dots', label: '読み込み中（点）', description: '短い待ち時間に。文章の横にも置ける', tags: ['待機', 'ドット', 'dots'] },
  { name: 'loader-bars', label: '読み込み中（棒）', description: '音声や録音の待ち時間に', tags: ['待機', '音', '波形', 'equalizer'] },
  { name: 'loader-pulse', label: '読み込み中（波紋）', description: '接続や位置の検索を待つ間に', tags: ['待機', '探索', 'ripple'] },
  { name: 'loader-orbit', label: '読み込み中（軌道）', description: '少し長い待ち時間に', tags: ['待機', '回転', 'orbit'] },
  { name: 'loader-grid', label: '読み込み中（格子）', description: '一覧や表の読み込みに', tags: ['待機', 'グリッド', 'grid'] },
  { name: 'loader-line', label: '読み込み中（帯）', description: '画面やカードの上端に。進み具合が分からないとき', tags: ['待機', 'プログレスバー', 'progress', 'bar'] },
  { name: 'typing', label: '入力中', description: '相手の入力や、AI の回答を待つ間に', tags: ['チャット', '会話', '考え中', 'chat'] },
  { name: 'success-check', label: '成功', description: '保存や送信が終わったとき。1 回だけ動く', tags: ['完了', 'チェック', 'done'] },
  { name: 'error-cross', label: '失敗', description: '処理に失敗したとき。1 回だけ動く', tags: ['エラー', 'バツ', 'fail'] },
  { name: 'ringing-bell', label: 'お知らせ', description: '新しい通知が届いたとき', tags: ['ベル', '通知', 'アラーム', 'notification'] },
  { name: 'progress-ring', label: '進み具合（輪）', description: '割合が分かる処理に。value で 0〜100 を渡す', tags: ['進捗', 'パーセント', 'プログレス', 'progress', 'percent'] },
  { name: 'like-heart', label: 'いいね', description: 'お気に入りや「いいね」を押したとき。1 回だけ動く', tags: ['ハート', 'お気に入り', '反応', 'like', 'favorite'] },
  { name: 'uploading', label: 'アップロード中', description: 'ファイルを送っている間に', tags: ['送信', 'クラウド', '同期', 'cloud'] },
  { name: 'downloading', label: 'ダウンロード中', description: 'ファイルを受け取っている間に', tags: ['受信', '保存', 'クラウド', 'cloud'] },
  { name: 'searching', label: '検索中', description: '検索や照合に時間がかかるとき', tags: ['探す', '虫眼鏡', 'search'] },
  { name: 'processing', label: '処理中', description: '集計や変換など、時間のかかる処理に', tags: ['歯車', '設定', '変換', 'gear'] },
  { name: 'sorting', label: '並べ替え中', description: '並べ替えや整理をしている間に', tags: ['ソート', '順番', '整理', 'sort'] },
  { name: 'sending', label: '送信中', description: 'メールやフォームを送っている間に', tags: ['紙飛行機', 'メール', 'send'] },
  { name: 'loading-page', label: 'ページ準備中', description: '画面全体の読み込みに', tags: ['待機', 'スケルトン', 'skeleton'] },
  { name: 'reconnecting', label: '再接続中', description: '通信の回復を待っているとき', tags: ['Wi-Fi', 'オフライン', '電波', 'network'] },
  { name: 'confetti', label: 'お祝い', description: '達成や当選を知らせるとき', tags: ['紙吹雪', 'クラッカー', 'celebration'] },
];

/** 要素を動かすプリセット（`src/lib/motion/`）。 */
export type MotionMeta = AnimationMeta;

export const motionCatalog: MotionMeta[] = [
  { name: 'fade-in', label: 'ふわっと現れる', description: '何にでも使える基本の登場', tags: ['フェード'] },
  { name: 'fade-up', label: '下から現れる', description: 'カードや一覧、通知の登場', tags: ['フェード', '上'] },
  { name: 'fade-down', label: '上から現れる', description: 'メニューや、上に出す知らせの登場', tags: ['フェード', '下'] },
  { name: 'fade-left', label: '右から現れる', description: '次の画面や、右からの追加に', tags: ['フェード', '左'] },
  { name: 'fade-right', label: '左から現れる', description: '前の画面へ戻るときに', tags: ['フェード', '右'] },
  { name: 'slide-up', label: '下からすべり込む', description: '下から出すシートや操作欄に', tags: ['スライド', 'シート'] },
  { name: 'slide-down', label: '上からすべり込む', description: '上に固定する帯やお知らせに', tags: ['スライド', 'バナー'] },
  { name: 'slide-left', label: '右からすべり込む', description: '右側の引き出しに', tags: ['スライド', 'ドロワー'] },
  { name: 'slide-right', label: '左からすべり込む', description: '左側のメニューに', tags: ['スライド', 'ドロワー'] },
  { name: 'zoom-in', label: '広がって現れる', description: 'ダイアログや拡大表示に', tags: ['ズーム', '拡大'] },
  { name: 'pop-in', label: '弾んで現れる', description: 'バッジや達成の表示に', tags: ['ポップ', 'バネ'] },
  { name: 'drop-in', label: '落ちて弾む', description: '目立たせたい知らせに', tags: ['落下', 'バネ', 'バウンス'] },
  { name: 'rotate-in', label: '回って現れる', description: '追加ボタンや、アイコンの切り替えに', tags: ['回転'] },
  { name: 'flip-in', label: 'めくれて現れる', description: 'カードの切り替えに', tags: ['めくる', '3D'] },
  { name: 'blur-in', label: 'ぼけて現れる', description: '見出しや写真の登場に', tags: ['ぼかし'] },
  { name: 'wipe-in', label: '左から見えてくる', description: '見出しや線、グラフの登場に', tags: ['ワイプ', '切り抜き'] },
  { name: 'fade-out', label: 'ふわっと消える', description: '何にでも使える基本の退場', tags: ['フェード'] },
  { name: 'fade-out-up', label: '上へ消える', description: '知らせを閉じるときに', tags: ['フェード', '上'] },
  { name: 'fade-out-down', label: '下へ消える', description: '下に出した知らせを閉じるときに', tags: ['フェード', '下'] },
  { name: 'fade-out-left', label: '左へ消える', description: '次の画面へ進むときに', tags: ['フェード', '左'] },
  { name: 'fade-out-right', label: '右へ消える', description: '一覧からの削除や、完了に', tags: ['フェード', '右'] },
  { name: 'slide-out-up', label: '上へすべり出る', description: '上の帯を閉じるときに', tags: ['スライド', 'バナー'] },
  { name: 'slide-out-down', label: '下へすべり出る', description: '下のシートを閉じるときに', tags: ['スライド', 'シート'] },
  { name: 'slide-out-left', label: '左へすべり出る', description: '左側のメニューを閉じるときに', tags: ['スライド', 'ドロワー'] },
  { name: 'slide-out-right', label: '右へすべり出る', description: '右側の引き出しを閉じるときに', tags: ['スライド', 'ドロワー'] },
  { name: 'zoom-out', label: '縮んで消える', description: 'ダイアログを閉じるときに', tags: ['ズーム', '縮小'] },
  { name: 'pop-out', label: 'ふくらんで消える', description: 'バッジやタグを外すときに', tags: ['ポップ'] },
  { name: 'rotate-out', label: '回って消える', description: 'アイコンの切り替えに', tags: ['回転'] },
  { name: 'flip-out', label: 'めくれて消える', description: 'カードの切り替えに', tags: ['めくる', '3D'] },
  { name: 'blur-out', label: 'ぼけて消える', description: '写真や場面の切り替えに', tags: ['ぼかし'] },
  { name: 'wipe-out', label: '左から消えていく', description: '見出しや線を隠すときに', tags: ['ワイプ', '切り抜き'] },
  { name: 'pulse', label: 'ふくらむ', description: '数の更新や、ボタンへの注目に', tags: ['強調', '拡大'] },
  { name: 'heartbeat', label: '2 回脈打つ', description: 'お気に入りや、大事な通知に', tags: ['鼓動', 'ハート'] },
  { name: 'bounce', label: '跳ねる', description: '下へ続くことの合図や、呼びかけに', tags: ['バウンス', 'ジャンプ'] },
  { name: 'shake', label: '横に震える', description: '入力の誤りを知らせるときに', tags: ['エラー', '振動'] },
  { name: 'nod', label: 'うなずく', description: '受け付けたことの合図に', tags: ['縦揺れ', '確認'] },
  { name: 'wiggle', label: '左右に傾く', description: 'ベルや、編集中のアイコンに', tags: ['揺れる'] },
  { name: 'tada', label: 'じゃーん', description: '達成やお祝いの表示に', tags: ['お祝い', '強調'] },
  { name: 'jelly', label: 'ぷるんと揺れる', description: '押したときの楽しい反応に', tags: ['ゼリー', '弾力'] },
  { name: 'flash', label: '点滅する', description: '変わった値を示すときに', tags: ['フラッシュ'] },
  { name: 'spin', label: '回り続ける', description: '更新ボタンや待機のアイコンに', tags: ['回転', '読み込み'] },
  { name: 'float', label: '浮かぶ', description: 'イラストや、空の画面の飾りに', tags: ['浮遊', '上下'] },
  { name: 'sway', label: 'ゆらゆら傾く', description: '看板や植物などの飾りに', tags: ['揺れる'] },
  { name: 'breathe', label: 'ゆっくり息づく', description: '録音中や待機中の表示に', tags: ['呼吸', '脈動'] },
  { name: 'blink', label: 'ゆっくり明滅する', description: '読み込み中の仮の表示や、接続待ちに', tags: ['スケルトン', '点滅'] },
];
