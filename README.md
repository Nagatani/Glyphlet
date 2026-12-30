# Glyphlet

統一したデザインルールで描いた SVG アイコン 298 種と、Web アプリ向けイラスト 34 種、CSS で動くアニメーション 22 種。
画面の要素を動かすプリセット 45 種も使えます。
検索・カスタマイズ・コピーができるカタログアプリも付いています。

![カタログアプリの画面。左に見た目の設定、右にアイコンの一覧が並ぶ](docs/catalog.png)

- **2 つの基本スタイル** — Outline（線画）と Duotone（淡い塗り＋線画）を、同じデータから切り替え
- **6 つのアイコンセット** — 効果音ライブラリ [Plucklet](https://github.com/Nagatani/Plucklet) の音色をかたどった Modern・Organic・Retro・Cyberpunk・Wa・Showa。どれも全 298 種
- **動くイラスト** — 読み込み中・成功・送信中など。JavaScript を使わず、SVG と CSS だけで動く
- **動きのプリセット** — 登場・退場・注目・くり返しの 45 種。緩急はベジエ曲線やバネで調整できる
- **色はテーマに追従** — 線は `currentColor`、イラストの差し色は CSS 変数 `--accent`
- **依存なし** — 素の SVG。React 版が必要とするのも React だけ
- **アクセシビリティ** — 既定は装飾扱い（`aria-hidden`）。`title` を渡すと読み上げ対象になる

## 収録アイコン

| 分類 | 種数 | 例 |
| --- | --- | --- |
| ナビゲーション・矢印 | 37 | 矢印、メニュー、ログイン、地図 |
| アクション・編集 | 43 | 保存、検索、拡大、クリップボード、鍵 |
| 文章・レイアウト | 15 | 太字、文字揃え、箇条書き、表、レイヤー |
| コミュニケーション・通知 | 31 | 通知、メール、ユーザー管理、評価、配信 |
| 音声・映像・再生 | 24 | 再生、早送り、音量、マイク、カメラ |
| ファイル・開発・機器 | 44 | ファイル・フォルダ操作、クラウド同期、Git、端末 |
| UI・ステータス | 41 | 警告、ロック、盾、電池、タイマー、トロフィー |
| ビジネス・コマース・グラフ | 34 | カート、通貨、グラフ、予定、チケット |
| 場所・乗り物・暮らし | 18 | 店舗、学校、乗り物、食事、医療 |
| 天気・自然 | 11 | 天気、火、水、葉 |

## カタログを開く

ブラウザで <https://nagatani.github.io/Glyphlet/> を開くと、すぐに使えます。

手元で動かす場合は Node.js 22.18 以上が必要です。

```bash
npm install
npm run dev
```

絵を選ぶと、SVG・React JSX・Data URL のコピーと、SVG・PNG のダウンロードができます（アニメーションは SVG のみ）。

## 他のプロジェクトで使う

入れ方の選び方、CLI で入れる場合の違い、注意事項は [使い方](docs/usage.md) にまとめています。

必要なフォルダを 1 つコピーするだけです。どちらも単独で動きます。

| 使い方 | コピーするフォルダ | 必要なもの |
| --- | --- | --- |
| [React コンポーネント](#react-コンポーネント) | `src/lib/react/` | React 18 以上、TypeScript |
| [SVG 文字列](#svg-文字列react-以外) | `src/lib/svg/` | TypeScript |
| [動きのプリセット](#動きのプリセット) | `src/lib/motion/` | TypeScript（`react.tsx` は React 19 以上） |
| [SVG ファイル](#svg-ファイル) | `src/assets/icons/` `src/assets/illustrations/` `src/assets/animations/` | なし |

### React コンポーネント

```bash
# 導入先プロジェクトのルートで実行（../Glyphlet は、このリポジトリの場所に置き換える）
mkdir -p src/glyphlet
cp -R ../Glyphlet/src/lib/react src/glyphlet/
```

```tsx
import { TrashIcon, ShieldCheckIcon, EmptyStateIllustration } from './glyphlet/react';

export function Example() {
  return (
    <>
      <button type="button">
        <TrashIcon size={18} /> 削除
      </button>

      {/* アイコンだけのボタンには名前を付ける */}
      <button type="button" aria-label="削除">
        <TrashIcon />
      </button>

      <ShieldCheckIcon size={32} strokeWidth={1.5} variant="duotone" color="#1E9E6A" title="保護されています" />

      <EmptyStateIllustration accent="#2F7DE1" />
    </>
  );
}
```

名前は、アイコンが `〜Icon`、イラストが `〜Illustration` です（`arrow-up-right` → `ArrowUpRightIcon`）。
使ったものだけがバンドルに含まれます。

| props | 対象 | 既定値 | 内容 |
| --- | --- | --- | --- |
| `size` | アイコン | `24`（Retro は `32`） | 幅と高さ |
| `strokeWidth` | アイコン | `2` | 線幅（24px グリッド基準。`1`〜`3` を推奨） |
| `variant` | アイコン | `'outline'` | `'outline'` または `'duotone'` |
| `accent` | イラスト | CSS 変数 `--accent` | 差し色 |
| `color` | 両方 | `currentColor` | 線の色 |
| `title` | 両方 | なし | 読み上げ用の名前 |

このほか `className` `onClick` `ref` など、`<svg>` の属性をそのまま渡せます。
イラストの大きさは `width` と `height`、または CSS で指定します。

### アニメーション

SVG の中に CSS を含めた、動くイラストです。JavaScript もアニメーション用のライブラリも要りません。

| 種類 | 名前 | 標準の大きさ |
| --- | --- | --- |
| 待機 | `loader-ring` `loader-dots` `loader-bars` `loader-pulse` `loader-orbit` `loader-grid` | 48×48 |
| | `loader-line`（帯） / `typing`（入力中） | 160×8 / 64×48 |
| 結果・通知 | `success-check` `error-cross` `like-heart`（1 回だけ動く） `ringing-bell` | 96×96 |
| 進み具合 | `progress-ring` | 96×96 |
| 場面 | `uploading` `downloading` `searching` `processing` `sorting` `sending` `loading-page` `reconnecting` `confetti` | 320×240 |

```tsx
import { LoaderRingAnimation, UploadingAnimation } from './glyphlet/react/animations';

<button type="button" disabled>
  <LoaderRingAnimation size={18} /> 保存しています
</button>

{/* 読み込み中であることは、文字でも伝える */}
<div role="status">
  <UploadingAnimation size={240} accent="#2F7DE1" speed={1.5} />
  <p>アップロードしています</p>
</div>
```

```ts
import { renderAnimation } from './glyphlet/svg/animations';

status.innerHTML = renderAnimation('success-check', { width: 72 });
```

| props（React） | 既定値 | 内容 |
| --- | --- | --- |
| `size` | 標準の幅 | 表示幅。高さは縦横比で決まる（`renderAnimation` では `width`） |
| `speed` | `1` | 速さの倍率。CSS 変数 `--gl-speed` でも指定できる |
| `paused` | `false` | 動きを止める。CSS 変数 `--gl-play: paused` でも指定できる |
| `value` | `70` | `progress-ring` の進み具合（0〜100）。CSS 変数 `--gl-value` でも指定できる |
| `accent` `color` `title` | — | イラストと同じ |

`progress-ring` は、`value` を変えると輪が滑らかに伸びます。割合は、外側の要素で読み上げにも伝えてください。

```tsx
<div role="progressbar" aria-label="アップロード" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
  <ProgressRingAnimation value={percent} />
</div>
```

- OS で「視差効果を減らす」などを選んでいる人には、動きを止めた絵を見せます。待機の表示だけは、ゆっくりした明滅に変わります。
- 動き続ける絵を長く表示する画面には、`paused` を切り替える「止める」ボタンを用意してください。
- `src/assets/animations/*.svg` は、`<img>` で読み込んでも動きます（色は変えられません）。
- `success-check` などをもう一度動かすには、React では `key` を変えて付け直します。
- `style-src` を厳しく制限した CSP のページに直接埋め込むと、CSS が止められて動きません。その場合は `<img>` で読み込みます。

### 動きのプリセット

ボタン・カード・アイコンなど、好きな要素を動かせます。ブラウザ標準の Web Animations API を使い、外部ライブラリは要りません。
[カタログ](https://nagatani.github.io/Glyphlet/)の「動き」で、曲線をドラッグしながら試し、コードをコピーできます。

| 種類 | 名前 |
| --- | --- |
| 登場 | `fade-in` `fade-up` `fade-down` `fade-left` `fade-right` `slide-up` `slide-down` `slide-left` `slide-right` `zoom-in` `pop-in` `drop-in` `rotate-in` `flip-in` `blur-in` `wipe-in` |
| 退場 | `fade-out` `fade-out-up` `fade-out-down` `fade-out-left` `fade-out-right` `slide-out-up` `slide-out-down` `slide-out-left` `slide-out-right` `zoom-out` `pop-out` `rotate-out` `flip-out` `blur-out` `wipe-out` |
| 注目 | `pulse` `heartbeat` `bounce` `shake` `nod` `wiggle` `tada` `jelly` `flash` |
| くり返し | `spin` `float` `sway` `breathe` `blink` |

名前の `up` や `left` は、動いていく向きです（`fade-up` は下から上へ現れる）。

```ts
import { animate, animateInView, draw, spring } from './glyphlet/motion';

animate(card, 'fade-up');
animate(input, 'shake', { distance: 6 });

// 緩急は、名前・ベジエ曲線・バネで指定する
animate(card, 'fade-up', { duration: 600, easing: [0.2, 0.8, 0.2, 1] });
animate(badge, 'zoom-in', { easing: spring({ bounce: 0.5 }) });

// 一覧を順に出す。スクロールして見えたときに動かす
animate(list.children, 'fade-up', { stagger: 60 });
animateInView(document.querySelectorAll('.feature'), 'fade-up', { stagger: 80 });

// 退場が終わってから取り除く
if (await animate(toast, 'fade-out-right').finished) toast.remove();

// アイコンやイラストの線を、描くように現す
draw(svg);
```

| 指定 | 既定値 | 内容 |
| --- | --- | --- |
| `duration` `delay` | 種類ごと / `0` | 長さと、始まるまでの時間（ミリ秒） |
| `easing` | 種類ごと | 名前（`easings` の一覧）、`[x1, y1, x2, y2]`、`spring({ bounce, duration })`、CSS の書式 |
| `distance` `scale` `angle` | 種類ごと | 移動の長さ（px か CSS の長さ）、倍率、角度。その動きを使うプリセットだけに効く |
| `iterations` | `1`（くり返しは `Infinity`） | 回数 |
| `stagger` | `0` | 要素が複数のとき、1 つごとにずらす時間（ミリ秒） |
| `onStart` | | 動き始めるときに 1 回だけ呼ぶ関数。音を鳴らすときなどに使う。`delay` の分だけ遅れ、`animateInView()` では見えたときに呼ぶ |

`animate()` は `play` `pause` `finish` `cancel` と `finished` を返します。`finished` は、終われば `true`、取り消せば `false` になります。

#### React

```tsx
import { Motion, Presence, useMotion } from './glyphlet/motion/react';

<Motion preset="fade-up" when="view" options={{ duration: 600 }}>…</Motion>

{/* 表示と非表示の両方に動きを付ける。退場が終わるまで要素を残す */}
<Presence show={open} enter="pop-in" exit="zoom-out">…</Presence>

const { ref, play } = useMotion<HTMLFormElement>();
<form ref={ref} onSubmit={() => valid || play('shake')}>…</form>
```

`when` は `mount`（表示したとき、既定）、`view`（見えたとき）、`hover`（指したときとフォーカスしたとき）です。

#### CSS だけで使う

`motionToCss('fade-up', { easing: [0.2, 0.8, 0.2, 1] })` は、クラスと `@keyframes` を文字列で返します。カタログの「CSS だけ」からもコピーできます。

#### 自分で作る

```ts
import { animate, definePreset } from './glyphlet/motion';

const swoop = definePreset({
  group: 'enter',
  duration: 500,
  easing: 'back-out',
  distance: 40,
  frames: ({ move }) => [{ opacity: '0', translate: `${move(-1)} ${move(1)}` }, { opacity: '1', translate: '0 0' }],
});
animate(card, swoop, { distance: 80 });
```

- OS の「動きを減らす」設定では、登場と退場を短いフェードに替え、注目とくり返しは動かしません。
- 要素に付いている `transform` はそのまま残ります（`flip-in` `flip-out` は例外で、動いている間だけ置き換えます）。
- 動いている途中で別の登場・退場に替えると、その時点の見た目から続けて動きます。
- 退場のあとは、消えた状態を保ちます。残して使い回す場合は、もう一度登場させるか `cancel()` で戻します。

### アイコンセット

[Plucklet](https://github.com/Nagatani/Plucklet) の音色に合わせたセットです。音と同じ名前で（`showa` だけは音色 `vintage` に合わせています）、部品名は基本のアイコンと変わりません。

| セット | 描き方 | 標準の線幅 |
| --- | --- | --- |
| `modern` | 丸みのある細い線。補助の線は淡く添える | `1.5` |
| `organic` | 筆。太さがゆらぎ、線の端が細くなる。ゆらぎがなじむよう太めにする | `2.5` |
| `retro` | 16×16 のドット絵 | なし（`strokeWidth` は無視） |
| `cyberpunk` | 直線だけの角張った形。角を 45 度に切り落とす | `2` |
| `wa` | 切り絵と家紋。塗りつぶした形を細い切れ目で分ける。鈴、猪目、四つ目結、反りのある屋根など | なし（`strokeWidth` は無視） |
| `showa` | ホーロー看板の影付き文字。太く丸い線に、右下へずれた影を付ける。黒電話、足付きテレビ、オート三輪など | `2.25` |

```tsx
// 1 つのセットだけを使う
import { TrashIcon } from './glyphlet/react/sets/retro';

// 画面の上で切り替える
import { TrashIcon } from './glyphlet/react/switchable';
<TrashIcon variant="cyberpunk" /> // outline / duotone / modern / organic / retro / cyberpunk / wa / showa
```

> **Retro は 16 の倍数の大きさ（16・32・48px）で使ってください。** 1 ドットが整数の画素になり、にじまずに表示されます。
> 高精細（2 倍）の画面なら 24px や 40px でもにじみません。標準の大きさは、このセットだけ 32px です。

`switchable` は 8 通りの描き方をすべて含みます。切り替えない場合は `sets/` から読み込むと軽くなります。
どちらも、使ったアイコンだけがバンドルに含まれます。

### SVG 文字列（React 以外）

```bash
mkdir -p src/glyphlet
cp -R ../Glyphlet/src/lib/svg src/glyphlet/
```

```ts
import { outlineIcons, renderIcon, renderIllustration } from './glyphlet/svg';

// 完成した SVG 文字列を名前で取り出す（Duotone 版は duotoneIcons）
button.innerHTML = outlineIcons.trash;

// 見た目を指定して作る
card.innerHTML = renderIcon('shield-check', { size: 32, variant: 'duotone', color: '#1E9E6A' });
hero.innerHTML = renderIllustration('welcome', { accent: '#2F7DE1' });
```

6 つのセットは `sets` から使います。

```ts
import { renderStyledIcon } from './glyphlet/svg/sets';

button.innerHTML = renderStyledIcon('trash', { variant: 'retro', size: 32 });
```

`IconName` 型があるので、存在しない名前は型エラーになります。

### SVG ファイル

`src/assets/icons/*.svg` は Duotone 形式です。Outline にするには
`<g data-layer="tone">…</g>` を削除するか、カタログで Outline を選んでダウンロードしてください。

`<img>` で読み込んだ SVG は、ページの文字色や CSS 変数を引き継ぎません。
色を変えたい場合はインラインで埋め込むか、カタログで色を指定して書き出してください。

### モノレポから参照する

npm / pnpm の workspaces や git submodule として置いた場合は、コピーせずにパッケージ名で読み込めます。
TypeScript のまま公開しているので、Vite などのバンドラーが必要です。

| 読み込み元 | 中身 |
| --- | --- |
| `glyphlet/react` | React コンポーネント |
| `glyphlet/react/sets/<セット名>` `glyphlet/react/switchable` | アイコンセットの React コンポーネント |
| `glyphlet/svg` `glyphlet/svg/sets` | SVG 文字列 |
| `glyphlet/catalog` | カテゴリ・日本語名・検索タグ |
| `glyphlet/react/animations` `glyphlet/svg/animations` | アニメーション |
| `glyphlet/motion` `glyphlet/motion/react` | 動きのプリセット |
| `glyphlet/icons/<name>.svg` `glyphlet/illustrations/<name>.svg` `glyphlet/animations/<name>.svg` | SVG ファイル |

### 色をテーマに合わせる

```css
:root {
  --accent: #2f7de1; /* イラストの差し色 */
  --on-accent: #ffffff; /* 差し色の上に描く線 */
}
.toolbar {
  color: #5a665f; /* 中のアイコンの線の色になる */
}
```

## アイコンを追加する

1. [DESIGN.md](DESIGN.md) のルールに沿って `src/assets/icons/<name>.svg` を作る
2. `src/assets/sets/` の `modern.ts` `retro.ts` `cyberpunk.ts` `wa.ts` `showa.ts` に、同じ名前の原画を足す（Organic は自動でできる）
3. `src/assets/catalog.ts` にカテゴリ・日本語名・タグを追加する
4. `npm run generate` で `src/lib/` を更新する
5. `npm test` でルール違反がないか確認する

イラストは `src/assets/illustrations/`、アニメーションは `src/assets/animations/` に SVG を 1 つ置き、3〜5 を行います。

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | カタログの開発サーバー |
| `npm run generate` | `src/assets/` から `src/lib/` を生成 |
| `npm test` | SVG の構文・属性・はみ出し・密度などの検証 |
| `npm run report` | 線の総延長と外形の一覧（重さの偏りの確認用） |
| `npm run build` | 生成・型検査・本番ビルド |

## ライセンス

[MIT](LICENSE)
