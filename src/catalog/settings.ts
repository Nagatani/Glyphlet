import type { IconVariant } from '../lib/svg';

export type Theme = 'light' | 'dark';

export interface Settings {
  size: number;
  strokeWidth: number;
  /** 空文字は「背景に合わせる」（`currentColor`） */
  color: string;
  accent: string;
  variant: IconVariant;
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
