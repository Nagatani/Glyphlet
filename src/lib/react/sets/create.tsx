import { forwardRef, type ComponentType, type ReactNode, type RefAttributes } from 'react';
import { a11yProps, type IconProps } from '../create';

export type SetName = 'modern' | 'organic' | 'retro' | 'cyberpunk' | 'wa' | 'showa';

export type SetIconProps = Omit<IconProps, 'variant'>;

export interface SwitchableIconProps extends SetIconProps {
  /** 描き方。既定値 `outline` */
  variant?: 'outline' | 'duotone' | SetName;
}

/** セットごとの標準の線幅。`retro` はドット絵、`wa` は切り絵なので線幅を持たない。 */
export const SET_STROKE: Readonly<Record<SetName, number>> = {
  modern: 1.5,
  organic: 1.75,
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

const style = (set: SetName, width: number) => {
  switch (set) {
    case 'modern':
      return { fill: 'none', stroke: 'currentColor', strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
    case 'organic':
      // 筆の形そのものに太さがあるので、足りない分だけ縁を足す
      return { fill: 'currentColor', stroke: 'currentColor', strokeWidth: Math.max(0, width - 1.2), strokeLinejoin: 'round' } as const;
    case 'retro':
      return { fill: 'currentColor', shapeRendering: 'crispEdges' } as const;
    case 'cyberpunk':
      return { fill: 'none', stroke: 'currentColor', strokeWidth: width, strokeLinecap: 'butt', strokeLinejoin: 'miter' } as const;
    case 'wa':
      return { fill: 'currentColor', fillRule: 'evenodd' } as const;
    case 'showa':
      return { fill: 'none', fillRule: 'evenodd', stroke: 'currentColor', strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  }
};

export function createSetIcon(displayName: string, set: SetName, body: ReactNode) {
  const Icon = forwardRef<SVGSVGElement, SetIconProps>(
    ({ size = SET_SIZE[set], strokeWidth = SET_STROKE[set], color = 'currentColor', title, ...props }, ref) => (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        {...style(set, Number(strokeWidth))}
        ref={ref}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        color={color}
        {...a11yProps(title, props)}
        {...props}
      >
        {title ? <title>{title}</title> : null}
        {body}
      </svg>
    ),
  );
  Icon.displayName = displayName;
  return Icon;
}

type Glyph<Props> = ComponentType<Props & RefAttributes<SVGSVGElement>>;

export function createSwitchableIcon(
  displayName: string,
  { base: Base, ...sets }: { base: Glyph<IconProps> } & Record<SetName, Glyph<SetIconProps>>,
) {
  const Icon = forwardRef<SVGSVGElement, SwitchableIconProps>(({ variant = 'outline', ...props }, ref) => {
    if (variant === 'outline' || variant === 'duotone') return <Base ref={ref} variant={variant} {...props} />;
    const Styled = sets[variant];
    return <Styled ref={ref} {...props} />;
  });
  Icon.displayName = displayName;
  return Icon;
}
