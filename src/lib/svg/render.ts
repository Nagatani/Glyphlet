import { iconParts, type IconName } from './icons';
import { illustrationParts, type IllustrationName } from './illustrations';

export type IconVariant = 'outline' | 'duotone';

export interface IconOptions {
  /** 表示サイズ（px）。既定値 24 */
  size?: number;
  /** 線幅（24px グリッド基準）。既定値 2 */
  strokeWidth?: number;
  /** 線の色。既定値 `currentColor` */
  color?: string;
  /** 既定値 `outline` */
  variant?: IconVariant;
  /** 読み上げ用の名前。省略すると装飾扱い（`aria-hidden="true"`）になる */
  title?: string;
}

export interface IllustrationOptions {
  /** 表示幅（px）。高さは 4:3 で決まる。既定値 320 */
  width?: number;
  /** 線の色。既定値 `currentColor` */
  color?: string;
  /** アクセント色。省略すると CSS 変数 `--accent` に従う */
  accent?: string;
  title?: string;
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const escapeXml = (text: string) => text.replace(/[&<>"]/g, (char) => ESCAPES[char]!);

/** 中身を、共通の属性を持つ `<svg>` で包む。`style` はルートに付ける CSS。 */
export function wrap(
  body: string,
  root: { width: number; height: number; viewBox: string; color: string; strokeWidth: number },
  title?: string,
  style = '',
): string {
  const a11y = title ? 'role="img"' : 'aria-hidden="true"';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${root.width}" height="${root.height}" viewBox="${root.viewBox}"` +
    ` fill="none" stroke="${escapeXml(root.color)}" stroke-width="${root.strokeWidth}"` +
    ` stroke-linecap="round" stroke-linejoin="round" ${a11y}${style && ` style="${escapeXml(style)}"`}>` +
    `${title ? `<title>${escapeXml(title)}</title>` : ''}${body}</svg>`
  );
}

/** アイコンを、指定した見た目の SVG 文字列にする。 */
export function renderIcon(name: IconName, options: IconOptions = {}): string {
  const { size = 24, strokeWidth = 2, color = 'currentColor', variant = 'outline', title } = options;
  const { tone, line } = iconParts[name];
  const body = variant === 'duotone' ? tone.replace('currentColor', () => escapeXml(color)) + line : line;
  return wrap(body, { width: size, height: size, viewBox: '0 0 24 24', color, strokeWidth }, title);
}

/** イラストを、指定した見た目の SVG 文字列にする。 */
export function renderIllustration(
  name: IllustrationName,
  options: IllustrationOptions = {},
): string {
  const { width = 320, color = 'currentColor', accent, title } = options;
  const source: string = illustrationParts[name];
  const body = accent ? source.replace(/var\(--accent,[^)]*\)/g, () => escapeXml(accent)) : source;
  const height = (width * 3) / 4;
  return wrap(body, { width, height, viewBox: '0 0 320 240', color, strokeWidth: 3 }, title);
}

const mapValues = <K extends string>(source: Record<K, unknown>, render: (name: K) => string) =>
  Object.fromEntries((Object.keys(source) as K[]).map((name) => [name, render(name)])) as Record<
    K,
    string
  >;

/** 名前 → 線画アイコンの SVG 文字列 */
export const outlineIcons = /*#__PURE__*/ mapValues(iconParts, (name) => renderIcon(name));

/** 名前 → 淡い塗り付きアイコンの SVG 文字列 */
export const duotoneIcons = /*#__PURE__*/ mapValues(iconParts, (name) =>
  renderIcon(name, { variant: 'duotone' }),
);

/** 名前 → イラストの SVG 文字列 */
export const illustrations = /*#__PURE__*/ mapValues(illustrationParts, (name) =>
  renderIllustration(name),
);
