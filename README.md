# Glyphlet

統一したデザインルールで描いた SVG アイコン 108 種と、Web アプリ向けイラスト 10 種。
検索・カスタマイズ・コピーができるカタログアプリも付いています。

![カタログアプリの画面。左に見た目の設定、右にアイコンの一覧が並ぶ](docs/catalog.png)

- **2 つのスタイル** — Outline（線画）と Duotone（淡い塗り＋線画）を、同じデータから切り替え
- **色はテーマに追従** — 線は `currentColor`、イラストの差し色は CSS 変数 `--accent`
- **依存なし** — 素の SVG。React 版が必要とするのも React だけ
- **アクセシビリティ** — 既定は装飾扱い（`aria-hidden`）。`title` を渡すと読み上げ対象になる

## カタログを開く

ブラウザで <https://nagatani.github.io/Glyphlet/> を開くと、すぐに使えます。

手元で動かす場合は Node.js 22.18 以上が必要です。

```bash
npm install
npm run dev
```

アイコンを選ぶと、SVG・React JSX・Data URL のコピーと、SVG・PNG のダウンロードができます。

## 他のプロジェクトで使う

必要なフォルダを 1 つコピーするだけです。どちらも単独で動きます。

| 使い方 | コピーするフォルダ | 必要なもの |
| --- | --- | --- |
| [React コンポーネント](#react-コンポーネント) | `src/lib/react/` | React 18 以上、TypeScript |
| [SVG 文字列](#svg-文字列react-以外) | `src/lib/svg/` | TypeScript |
| [SVG ファイル](#svg-ファイル) | `src/assets/icons/` `src/assets/illustrations/` | なし |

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
| `size` | アイコン | `24` | 幅と高さ |
| `strokeWidth` | アイコン | `2` | 線幅（24px グリッド基準。`1`〜`3` を推奨） |
| `variant` | アイコン | `'outline'` | `'outline'` または `'duotone'` |
| `accent` | イラスト | CSS 変数 `--accent` | 差し色 |
| `color` | 両方 | `currentColor` | 線の色 |
| `title` | 両方 | なし | 読み上げ用の名前 |

このほか `className` `onClick` `ref` など、`<svg>` の属性をそのまま渡せます。
イラストの大きさは `width` と `height`、または CSS で指定します。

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
| `glyphlet/svg` | SVG 文字列 |
| `glyphlet/catalog` | カテゴリ・日本語名・検索タグ |
| `glyphlet/icons/<name>.svg` `glyphlet/illustrations/<name>.svg` | SVG ファイル |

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
2. `src/assets/catalog.ts` にカテゴリ・日本語名・タグを追加する
3. `npm run generate` で `src/lib/` を更新する
4. `npm test` でルール違反がないか確認する

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | カタログの開発サーバー |
| `npm run generate` | `src/assets/` から `src/lib/` を生成 |
| `npm test` | SVG の構文・属性・はみ出し・密度などの検証 |
| `npm run report` | 線の総延長と外形の一覧（重さの偏りの確認用） |
| `npm run build` | 生成・型検査・本番ビルド |

## ライセンス

[MIT](LICENSE)
