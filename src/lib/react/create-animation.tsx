import { forwardRef, type CSSProperties, type ReactNode } from 'react';
import { a11yProps, base, type SvgProps } from './create';

export interface AnimationProps extends SvgProps {
  /** 表示幅。高さは縦横比で決まる。既定値は絵ごとの標準の幅 */
  size?: number;
  /** アクセント色。省略すると CSS 変数 `--accent` に従う */
  accent?: string;
  /** 再生速度の倍率。既定値 1 */
  speed?: number;
  /** 動きを止める */
  paused?: boolean;
  /** 進み具合（0〜100）。`progress-ring` だけで使う */
  value?: number;
  /** 読み上げ用の名前。省略すると装飾扱い（`aria-hidden`）になる */
  title?: string;
}

interface Frame {
  width: number;
  height: number;
  strokeWidth: number;
}

export function createAnimation(displayName: string, frame: Frame, css: string, body: ReactNode) {
  const Animation = forwardRef<SVGSVGElement, AnimationProps>(
    ({ size = frame.width, accent, speed, paused, value, title, style, ...props }, ref) => {
      // 省略したときは変数を付けず、親要素で指定した値を引き継ぐ
      const vars = {
        ...(accent && { '--accent': accent }),
        ...(speed !== undefined && { '--gl-speed': speed }),
        ...(paused && { '--gl-play': 'paused' }),
        ...(value !== undefined && { '--gl-value': value }),
        ...style,
      } as CSSProperties;
      return (
        <svg
          {...base}
          ref={ref}
          width={size}
          height={Math.round(((size * frame.height) / frame.width) * 100) / 100}
          viewBox={`0 0 ${frame.width} ${frame.height}`}
          stroke="currentColor"
          strokeWidth={frame.strokeWidth}
          style={Object.keys(vars).length > 0 ? vars : undefined}
          {...a11yProps(title, props)}
          {...props}
        >
          {title ? <title>{title}</title> : null}
          <style>{css}</style>
          {body}
        </svg>
      );
    },
  );
  Animation.displayName = displayName;
  return Animation;
}
