import type { IconName } from '../icons';
import { renderIcon, type IconOptions, type IconVariant } from '../render';
import { escapeXml } from '../wrap';
import { cyberpunkIcons } from './cyberpunk';
import { modernIcons } from './modern';
import { organicIcons } from './organic';
import { retroIcons } from './retro';
import { showaIcons } from './showa';
import { waIcons } from './wa';

/** Plucklet の音色をかたどったセット。 */
export const iconSets = {
  modern: modernIcons,
  organic: organicIcons,
  retro: retroIcons,
  cyberpunk: cyberpunkIcons,
  wa: waIcons,
  showa: showaIcons,
} as const;

export type SetName = keyof typeof iconSets;

/** セットごとの標準の線幅。`retro` はドット絵、`wa` は切り絵なので線幅を持たない。 */
export const SET_STROKE: Readonly<Record<SetName, number>> = {
  modern: 1.5,
  organic: 2.5,
  retro: 0,
  cyberpunk: 2,
  wa: 0,
  showa: 2.25,
};

/** セットごとの標準の大きさ。`retro` は 16 の倍数にすると、1 ドットが整数の画素になりにじまない。 */
export const SET_SIZE: Readonly<Record<SetName, number>> = {
  modern: 24,
  organic: 24,
  retro: 32,
  cyberpunk: 24,
  wa: 24,
  showa: 24,
};

export interface StyledIconOptions extends Omit<IconOptions, 'variant'> {
  /** 既定値 `outline` */
  variant?: IconVariant | SetName;
}

const attributes: Record<SetName, (color: string, width: number) => string> = {
  modern: (color, width) =>
    `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`,
  // 筆の形そのものに太さがあるので、足りない分だけ縁を足す
  organic: (color, width) =>
    `fill="${color}" stroke="${color}" stroke-width="${Math.round(Math.max(0, width - 1.2) * 100) / 100}" stroke-linejoin="round"`,
  retro: (color) => `fill="${color}" shape-rendering="crispEdges"`,
  cyberpunk: (color, width) =>
    `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="butt" stroke-linejoin="miter"`,
  wa: (color) => `fill="${color}" fill-rule="evenodd"`,
  showa: (color, width) =>
    `fill="none" fill-rule="evenodd" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`,
};

/** `renderIcon` に 6 つのセットを加えた版。名前と見た目を選んで SVG 文字列にする。 */
export function renderStyledIcon(name: IconName, options: StyledIconOptions = {}): string {
  const { variant = 'outline', ...rest } = options;
  if (variant === 'outline' || variant === 'duotone') return renderIcon(name, { ...rest, variant });
  const { size = SET_SIZE[variant], strokeWidth = SET_STROKE[variant], color = 'currentColor', title } = rest;
  const ink = escapeXml(color);
  const body = iconSets[variant][name].replaceAll('currentColor', () => ink);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"` +
    ` ${attributes[variant](ink, strokeWidth)} ${title ? 'role="img"' : 'aria-hidden="true"'}>` +
    `${title ? `<title>${escapeXml(title)}</title>` : ''}${body}</svg>`
  );
}
