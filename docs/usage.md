# Glyphlet の使い方

自分のプロジェクトに入れるときの選び方と、注意事項です。props や指定の一覧は [README](../README.md) にあります。

## 入れ方を選ぶ

| したいこと | 入れ方 |
| --- | --- |
| 数個のアイコンだけ欲しい | [カタログ](https://nagatani.github.io/Glyphlet/)で選び、SVG か JSX をコピーする |
| React で多く使う | `src/lib/react/` をコピーする |
| React 以外で多く使う | `src/lib/svg/` をコピーする |
| 要素に動きを付ける | `src/lib/motion/` をコピーする |
| `<img>` や CSS から使う | `src/assets/` の SVG ファイルをコピーする |
| UI 部品や効果音とテーマを合わせて切り替える | [Letforge の CLI](#letforge-の-cli-で入れる) を使う |

npm には公開していません。`npm install glyphlet` は使わないでください。

## フォルダをコピーする

導入先のプロジェクトのルートで実行します。`../Glyphlet` は、このリポジトリの場所に置き換えてください。

```sh
mkdir -p src/glyphlet
cp -R ../Glyphlet/src/lib/react src/glyphlet/    # React
cp -R ../Glyphlet/src/lib/svg src/glyphlet/      # React 以外
cp -R ../Glyphlet/src/lib/motion src/glyphlet/   # 動き
```

- **フォルダごとコピーしてください。** 中のファイルは互いを参照しています。React を使わないなら、`motion/react.tsx` は消して構いません。
- すでに `src/glyphlet/react/` があるときは、先に消してからコピーします。残したままだと、前の版だけにあったファイルが混ざります。
- TypeScript のままなので、Vite などのビルドが必要です。
- `src/lib/` は生成されたファイルです。導入先で形を直すと、次に置き換えたときに消えます。自作のアイコンは別のフォルダに置いてください。
- `src/glyphlet/` は、Prettier や ESLint の対象から外しておくと、更新したときの差分が読みやすくなります。

### 更新する

Glyphlet を新しくし、フォルダを消してコピーし直します。どの版を入れたかは記録されないので、コピー元のコミットをコミットメッセージなどに書いておくと、あとで比べられます。

## Letforge の CLI で入れる

[CLI](https://github.com/Nagatani/Letforge/blob/main/packages/cli/README.md) は、指定したものだけをコピーします。リポジトリの取得は要りません。以下の `letforge` は `npx <CLI の URL>` のことです。

```sh
letforge add --icons trash,bell,arrow-up-right
letforge add --animations loader-ring,typing
letforge add --with-motion
```

フォルダをコピーした場合とは、次の点が違います。

| | フォルダをコピー | CLI |
| --- | --- | --- |
| 読み込み元 | `./glyphlet/react` など | すべて `./letforge` |
| 使えるアイコン | 全種 | **指定した分だけ** |
| イラスト | 使える | **入らない** |
| 描き方 | 自分で選ぶ | テーマに合わせて切り替わる |

```tsx
// React：Icon に渡すと、テーマに合った描き方になる
import { Icon, TrashIcon } from './letforge';
<Icon of={TrashIcon} />
```

```html
<!-- Web Components -->
<lf-icon name="trash"></lf-icon>
<lf-icon name="bell" label="お知らせ"></lf-icon>
```

- **`<TrashIcon />` と直接書くと、テーマが変わっても線画のままです。** 連動させるには `<Icon of={TrashIcon} />` にします。
- **`<lf-icon>` は、入れていない名前を書いても何も表示せず、エラーにもなりません。** 出ないときは `letforge add --icons <名前>` で足してください。
- 名前はカンマで区切り、空白を入れません。`--icons trash, bell` はエラーになります。
- あとから `--icons` を実行すると、前に入れたアイコンに加わります。外すのは `letforge remove --icons bell` です。
- `--with-sound` も使うなら、動きに音を付けられます。`animate()` には音が付かないので、React では `Motion` `Presence` `useMotion`、Web Components では `animateWithSound()` を使います。
- イラストが必要なら、`src/lib/react/`（または `svg/`）をコピーして、イラストだけをそこから読み込みます。

`npx` のキャッシュや上書きの規則など、CLI に共通の注意は [CLI の注意事項](https://github.com/Nagatani/Letforge/blob/main/docs/cli.md) にあります。

## 使うときの注意

### 名前を付ける・付けない

- 文字と並べるアイコンには、`title` を付けません。同じ内容が 2 回読み上げられます。
- アイコンだけのボタンには、ボタンの側に `aria-label` を付けます。
- 状態をアイコンの色だけで示さないでください。文字も添えます。

### 大きさ

- `retro` は、16・32・48px で使います。ほかの大きさでは、ドットがにじむことがあります。
- `retro` と `wa` では、`strokeWidth` は効きません。
- 小さく表示するときは `outline` が見分けやすく、`duotone` の淡い塗りは目立ちません。

### 色

- 線の色は、親の `color` に従います。色が付かないときは、親に `color` があるか確かめてください。
- `<img src="….svg">` には、ページの色も `--accent` も届きません。色を変えるなら、インラインで埋め込みます。
- イラストを暗い背景に置くときは、`--accent` と `--on-accent` の両方を決めてください。

### ファイルの大きさ

- React 版は、使ったものだけがビルドに含まれます。
- **`svg/` の `outlineIcons` や `renderIcon()` は、名前で引けるように全種を含みます。** 数個しか使わないなら、カタログから SVG をコピーするほうが軽くなります。
- 描き方を切り替えないなら、`react/switchable` ではなく `react/sets/<セット名>` を使います。

### SVG 文字列と安全性

- `color`・`accent`・`title` は、エスケープしてから埋め込みます。
- 名前（`IconName`）は確かめません。URL や入力欄の値を渡すときは、`Object.hasOwn(outlineIcons, name)` で確かめてください。ない名前を渡すと例外になります。

### 動き

- OS の「動きを減らす」設定では、自動で控えめになります。自分で止める処理は要りません。
- 動き続ける絵やくり返しの動きには、止める手段を用意してください。
- 退場の動き（`fade-out` など）は、終わっても要素を消しません。`finished` を待って取り除くか、React では `Presence` を使います。
- `animate()` は要素が必要です。サーバー側では呼ばず、React なら `useMotion()` か `useEffect` の中で使います。
- `motion/react.tsx` には React 19 が必要です。アイコンだけなら React 18 で使えます。
- Next.js のサーバーコンポーネントで `motion/react` を使うときは、`'use client'` を書いたファイルから読み込みます。

## 困ったとき

| 症状 | 確かめること |
| --- | --- |
| アイコンが見えない | 背景と同じ色になっていないか。親の `color` を見る |
| `〜Icon` が見つからない | 名前の書き方（`arrow-up-right` → `ArrowUpRightIcon`）。CLI なら `--icons` で足したか |
| `<img>` のアイコンの色が変わらない | インラインで埋め込む |
| アニメーションが動かない | OS の「動きを減らす」設定、CSP の `style-src`、CSS 変数 `--gl-play` |
| テーマを変えてもアイコンが変わらない | `<Icon of={…} />` を使っているか |
