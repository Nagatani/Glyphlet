import { escapeXml, wrap } from '../render';
import { animationParts, type AnimationName } from './data';

export type { AnimationName } from './data';

export interface AnimationOptions {
  /** 表示幅（px）。高さは縦横比で決まる。既定値は絵ごとの標準の幅 */
  width?: number;
  /** 線の色。既定値 `currentColor` */
  color?: string;
  /** アクセント色。省略すると CSS 変数 `--accent` に従う */
  accent?: string;
  /** 再生速度の倍率。既定値 1 */
  speed?: number;
  /** 動きを止める */
  paused?: boolean;
  /** 進み具合（0〜100）。`progress-ring` だけで使う */
  value?: number;
  /** 読み上げ用の名前。省略すると装飾扱い（`aria-hidden="true"`）になる */
  title?: string;
}

export const animationNames = /*#__PURE__*/ Object.keys(animationParts) as AnimationName[];

/** アニメーションを、CSS を含む 1 つの SVG 文字列にする。 */
export function renderAnimation(name: AnimationName, options: AnimationOptions = {}): string {
  const { color = 'currentColor', accent, speed, paused, value, title } = options;
  const { css, body, ...size } = animationParts[name];
  const width = options.width ?? size.width;
  const paint = (source: string) =>
    (accent ? source.replace(/var\(--accent,[^)]*\)/g, () => escapeXml(accent)) : source).replaceAll('currentColor', () => escapeXml(color));
  // CSS はページ全体に効くため、絵ごとの違いは書き換えずに、ルートの変数で渡す
  const vars = [speed !== undefined && `--gl-speed:${speed}`, paused && '--gl-play:paused', value !== undefined && `--gl-value:${value}`].filter(Boolean).join(';');
  return wrap(
    `<style>${css}</style>${paint(body)}`,
    {
      width,
      height: Math.round(((width * size.height) / size.width) * 100) / 100,
      viewBox: `0 0 ${size.width} ${size.height}`,
      color,
      strokeWidth: size.strokeWidth,
    },
    title,
    vars,
  );
}
