import type { IconVariant } from '../lib/svg';
import { SET_STROKE, type SetName } from '../lib/svg/sets';

export type Theme = 'light' | 'dark';
export type Style = IconVariant | SetName;

export const STYLES: { value: Style; label: string }[] = [
  { value: 'outline', label: 'Outline' },
  { value: 'duotone', label: 'Duotone' },
  { value: 'modern', label: 'Modern' },
  { value: 'organic', label: 'Organic' },
  { value: 'retro', label: 'Retro' },
  { value: 'cyberpunk', label: 'Cyberpunk' },
  { value: 'wa', label: 'Wa' },
  { value: 'showa', label: 'Showa' },
];

export const isSet = (style: Style): style is SetName => style !== 'outline' && style !== 'duotone';

/** 線幅を変えられる描き方か。ドット絵の Retro と切り絵の Wa には線がない。 */
export const hasStroke = (style: Style): boolean => strokeOf(style) > 0;

/** その描き方の標準の線幅。 */
export const strokeOf = (style: Style): number => (isSet(style) ? SET_STROKE[style] : 2);

/** Retro は 1 ドットが整数の画素になる大きさに限る。ほかの描き方では、いまの大きさを保つ。 */
export const sizeOf = (style: Style, size: number): number =>
  style === 'retro' ? Math.max(1, Math.round(size / 16)) * 16 : size;

export interface Settings {
  size: number;
  strokeWidth: number;
  /** 空文字は「背景に合わせる」（`currentColor`） */
  color: string;
  accent: string;
  variant: Style;
  theme: Theme;
}

export const DEFAULT_ACCENT = '#F2643D';

/** 背景ごとの標準の文字色。styles.css の `--ink` と揃える。 */
export const INK: Record<Theme, string> = { light: '#16211C', dark: '#E9EEEA' };

export const colorPresets = [
  { value: '', label: '背景に合わせる' },
  { value: '#F2643D', label: 'コーラル' },
  { value: '#C98A00', label: 'マスタード' },
  { value: '#1E9E6A', label: 'グリーン' },
  { value: '#2F7DE1', label: 'ブルー' },
  { value: '#8A5CD6', label: 'バイオレット' },
];

export const accentPresets = colorPresets.filter((preset) => preset.value);

export const initialSettings = (): Settings => ({
  size: 28,
  strokeWidth: 2,
  color: '',
  accent: DEFAULT_ACCENT,
  variant: 'outline',
  theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
});
