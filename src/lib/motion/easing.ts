/** 緩急。cubic-bezier の 4 つの値と、バネの動きを扱う。 */

/** cubic-bezier の制御点 `[x1, y1, x2, y2]`。x は 0〜1、y は範囲の外に出せる（行き過ぎて戻る動きになる）。 */
export type Bezier = readonly [x1: number, y1: number, x2: number, y2: number];

/** 名前の付いた緩急。`standard` から `accelerate` までは Material Design 3 の値に合わせている。 */
export const easings = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
  standard: [0.2, 0, 0, 1],
  decelerate: [0.05, 0.7, 0.1, 1],
  accelerate: [0.3, 0, 0.8, 0.15],
  'back-in': [0.36, 0, 0.66, -0.56],
  'back-out': [0.34, 1.56, 0.64, 1],
  'back-in-out': [0.68, -0.6, 0.32, 1.6],
} as const satisfies Record<string, Bezier>;

export type EasingName = keyof typeof easings;

export interface Spring {
  /** CSS の `linear()`。 */
  readonly css: string;
  /** 揺れが収まるまでの時間（ミリ秒）。 */
  readonly duration: number;
}

/** 名前、制御点、`spring()` の結果、CSS の書式（`steps(4)` など）のどれか。 */
export type Easing = EasingName | Bezier | Spring | (string & {});

const round = (value: number) => Math.round(value * 1000) / 1000;

export interface SpringOptions {
  /** 弾み具合。0 で弾まず、大きいほど何度も揺れる（0〜0.8）。既定値 0.3 */
  bounce?: number;
  /** 目標に届くまでのおおよその時間（ミリ秒）。揺れが収まるまでの時間はこれより長い。既定値 400 */
  duration?: number;
}

/** バネの動きを作る。`easing` に渡すと、長さもバネに合わせて決まる。 */
export function spring({ bounce = 0.3, duration = 400 }: SpringOptions = {}): Spring {
  if (!(bounce >= 0 && bounce <= 0.8)) throw new RangeError(`bounce は 0〜0.8 で指定してください: ${bounce}`);
  if (!(duration > 0 && duration < Infinity)) throw new RangeError(`duration は 0 より大きい値にしてください: ${duration}`);
  const damping = 1 - bounce;
  const speed = (2 * Math.PI) / duration;
  const swing = speed * Math.sqrt(1 - damping * damping);
  const position = (time: number) => {
    const decay = Math.exp(-damping * speed * time);
    if (swing === 0) return 1 - decay * (1 + speed * time);
    return 1 - decay * (Math.cos(swing * time) + ((damping * speed) / swing) * Math.sin(swing * time));
  };
  // 振れ幅が 0.1% を下回るまで。弾まないバネは余分に時間がかかる
  const settle = Math.round((bounce === 0 ? 9.3 : Math.log(1000)) / (damping * speed));
  const count = Math.max(24, Math.ceil(((settle * swing) / (2 * Math.PI)) * 16));
  const points = Array.from({ length: count + 1 }, (_, i) => (i === count ? 1 : round(position((settle * i) / count))));
  return { css: `linear(${points.join(', ')})`, duration: settle };
}

export const isSpring = (easing: Easing): easing is Spring => typeof easing === 'object' && 'css' in easing;

/** CSS と Web Animations API の両方で使える書式にする。 */
export function easingToCss(easing: Easing): string {
  if (isSpring(easing)) return easing.css;
  const points = typeof easing === 'string' ? (easings as Record<string, Bezier>)[easing] : easing;
  if (!points) return easing as string;
  const [x1, , x2] = points;
  if (points.length !== 4 || !points.every(Number.isFinite) || x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) {
    throw new RangeError(`緩急は [x1, y1, x2, y2] で、x は 0〜1 にしてください: ${points.join(', ')}`);
  }
  return easing === 'linear' ? 'linear' : `cubic-bezier(${points.map(round).join(', ')})`;
}
