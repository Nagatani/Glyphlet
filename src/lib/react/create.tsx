import { forwardRef, type CSSProperties, type ReactNode, type SVGProps } from 'react';

export type SvgProps = Omit<SVGProps<SVGSVGElement>, 'ref' | 'children' | 'viewBox'>;

export interface IconProps extends SvgProps {
  /** 表示サイズ。既定値 24 */
  size?: number | string;
  /** 線幅（24px グリッド基準）。既定値 2 */
  strokeWidth?: number | string;
  /** 線の色。既定値 `currentColor` */
  color?: string;
  /** 既定値 `outline` */
  variant?: 'outline' | 'duotone';
  /** 読み上げ用の名前。省略すると装飾扱い（`aria-hidden`）になる */
  title?: string;
}

export interface IllustrationProps extends SvgProps {
  /** アクセント色。省略すると CSS 変数 `--accent` に従う */
  accent?: string;
  /** 読み上げ用の名前。省略すると装飾扱い（`aria-hidden`）になる */
  title?: string;
}

export const base = {
  xmlns: 'http://www.w3.org/2000/svg',
  fill: 'none',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** `aria-label` で名前を付けた場合も、支援技術から隠さない。 */
export function a11yProps(title: string | undefined, props: SvgProps) {
  const named = title || props['aria-label'] || props['aria-labelledby'];
  return named ? ({ role: 'img' } as const) : ({ 'aria-hidden': true } as const);
}

export function createIcon(displayName: string, tone: ReactNode, line: ReactNode) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(
    (
      { size = 24, strokeWidth = 2, color = 'currentColor', variant = 'outline', title, ...props },
      ref,
    ) => (
      <svg
        {...base}
        ref={ref}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        color={color}
        {...a11yProps(title, props)}
        {...props}
      >
        {title ? <title>{title}</title> : null}
        {variant === 'duotone' ? tone : null}
        {line}
      </svg>
    ),
  );
  Icon.displayName = displayName;
  return Icon;
}

export function createIllustration(displayName: string, body: ReactNode) {
  const Illustration = forwardRef<SVGSVGElement, IllustrationProps>(
    ({ accent, title, style, ...props }, ref) => (
      <svg
        {...base}
        ref={ref}
        width={320}
        height={240}
        viewBox="0 0 320 240"
        stroke="currentColor"
        strokeWidth={3}
        style={accent ? ({ '--accent': accent, ...style } as CSSProperties) : style}
        {...a11yProps(title, props)}
        {...props}
      >
        {title ? <title>{title}</title> : null}
        {body}
      </svg>
    ),
  );
  Illustration.displayName = displayName;
  return Illustration;
}
