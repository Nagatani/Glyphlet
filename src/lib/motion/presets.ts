/** 動きのプリセット。要素自身の `transform` を壊さないよう、`translate` `rotate` `scale` を個別に動かす。 */
import { spring, type Easing } from './easing';

/** 登場・退場・注目・くり返し。 */
export type MotionGroup = 'enter' | 'exit' | 'attention' | 'loop';

export type Frame = Partial<
  Record<'opacity' | 'translate' | 'rotate' | 'scale' | 'transform' | 'filter' | 'clipPath' | 'easing', string>
> & { offset?: number };

/** 動きの大きさ。どれを使うかはプリセットごとに違う。 */
export interface MotionAmount {
  /** 移動の長さ。数値は px。`'2rem'` や `'100%'`（自分の大きさ）も使える */
  distance?: number | string;
  /** 倍率。登場では始まりの、退場では終わりの大きさ */
  scale?: number;
  /** 角度（度） */
  angle?: number;
}

export interface MotionPreset extends MotionAmount {
  group: MotionGroup;
  /** 長さ（ミリ秒） */
  duration: number;
  easing: Easing;
  frames(amount: Amount): Frame[];
}

/** プリセットの中で使う、動きの大きさ。 */
export interface Amount {
  /** 移動の長さの `ratio` 倍を CSS の長さで返す */
  move(ratio: number): string;
  scale: number;
  angle: number;
}

/** 自分でプリセットを作る。型の確認だけをして、そのまま返す。 */
export const definePreset = <T extends MotionPreset>(preset: T): T => preset;

type Axis = (length: string) => string;
const x: Axis = (length) => `${length} 0`;
const y: Axis = (length) => `0 ${length}`;

const enter = (frames: MotionPreset['frames'], rest: Partial<MotionPreset> = {}): MotionPreset => ({
  group: 'enter', duration: 400, easing: 'decelerate', frames, ...rest,
});
const exit = (frames: MotionPreset['frames'], rest: Partial<MotionPreset> = {}): MotionPreset => ({
  group: 'exit', duration: 250, easing: 'accelerate', frames, ...rest,
});
const attention = (frames: MotionPreset['frames'], rest: Partial<MotionPreset> = {}): MotionPreset => ({
  group: 'attention', duration: 700, easing: 'linear', frames, ...rest,
});
const loop = (frames: MotionPreset['frames'], rest: Partial<MotionPreset> = {}): MotionPreset => ({
  group: 'loop', duration: 2400, easing: 'linear', frames, ...rest,
});

const fadeFrom = (axis: Axis, sign: number) =>
  enter(({ move }) => [{ opacity: '0', translate: axis(move(sign)) }, { opacity: '1', translate: '0 0' }], { distance: 24 });
const fadeTo = (axis: Axis, sign: number) =>
  exit(({ move }) => [{ opacity: '1', translate: '0 0' }, { opacity: '0', translate: axis(move(sign)) }], { distance: 24 });
const slideFrom = (axis: Axis, sign: number) =>
  enter(({ move }) => [{ translate: axis(move(sign)) }, { translate: '0 0' }], { distance: '100%' });
const slideTo = (axis: Axis, sign: number) =>
  exit(({ move }) => [{ translate: '0 0' }, { translate: axis(move(sign)) }], { distance: '100%' });

/** 値を等間隔に並べ、間を滑らかにつなぐ。 */
const swing = (property: 'translate' | 'rotate' | 'scale', values: string[]): Frame[] =>
  values.map((value) => ({ [property]: value, easing: 'ease-in-out' }));

const turn = (angle: number) => `perspective(600px) rotateX(${angle}deg)`;

export const motionPresets = {
  'fade-in': enter(() => [{ opacity: '0' }, { opacity: '1' }]),
  'fade-up': fadeFrom(y, 1),
  'fade-down': fadeFrom(y, -1),
  'fade-left': fadeFrom(x, 1),
  'fade-right': fadeFrom(x, -1),
  'slide-up': slideFrom(y, 1),
  'slide-down': slideFrom(y, -1),
  'slide-left': slideFrom(x, 1),
  'slide-right': slideFrom(x, -1),
  'zoom-in': enter(({ scale }) => [{ opacity: '0', scale: `${scale}` }, { opacity: '1', scale: '1' }], { scale: 0.85 }),
  'pop-in': enter(({ scale }) => [{ opacity: '0', scale: `${scale}` }, { opacity: '1', offset: 0.3 }, { opacity: '1', scale: '1' }], {
    scale: 0.4,
    ...springy(),
  }),
  'drop-in': enter(({ move }) => [{ opacity: '0', translate: y(move(-1)) }, { opacity: '1', offset: 0.3 }, { opacity: '1', translate: '0 0' }], {
    distance: 80,
    ...springy(),
  }),
  'rotate-in': enter(({ angle, scale }) => [{ opacity: '0', rotate: `${-angle}deg`, scale: `${scale}` }, { opacity: '1', rotate: '0deg', scale: '1' }], {
    angle: 90,
    scale: 0.6,
    easing: 'back-out',
  }),
  'flip-in': enter(({ angle }) => [{ opacity: '0', transform: turn(-angle) }, { opacity: '1', transform: turn(0) }], { angle: 80, duration: 500 }),
  'blur-in': enter(({ scale }) => [{ opacity: '0', filter: 'blur(12px)', scale: `${scale}` }, { opacity: '1', filter: 'blur(0px)', scale: '1' }], {
    scale: 1.05,
    duration: 500,
  }),
  'wipe-in': enter(() => [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 600, easing: 'standard' }),

  'fade-out': exit(() => [{ opacity: '1' }, { opacity: '0' }]),
  'fade-out-up': fadeTo(y, -1),
  'fade-out-down': fadeTo(y, 1),
  'fade-out-left': fadeTo(x, -1),
  'fade-out-right': fadeTo(x, 1),
  'slide-out-up': slideTo(y, -1),
  'slide-out-down': slideTo(y, 1),
  'slide-out-left': slideTo(x, -1),
  'slide-out-right': slideTo(x, 1),
  'zoom-out': exit(({ scale }) => [{ opacity: '1', scale: '1' }, { opacity: '0', scale: `${scale}` }], { scale: 0.85 }),
  'pop-out': exit(({ scale }) => [{ opacity: '1', scale: '1' }, { opacity: '1', offset: 0.6 }, { opacity: '0', scale: `${scale}` }], {
    scale: 0.4,
    duration: 300,
    easing: 'back-in',
  }),
  'rotate-out': exit(({ angle, scale }) => [{ opacity: '1', rotate: '0deg', scale: '1' }, { opacity: '0', rotate: `${angle}deg`, scale: `${scale}` }], {
    angle: 90,
    scale: 0.6,
  }),
  'flip-out': exit(({ angle }) => [{ opacity: '1', transform: turn(0) }, { opacity: '0', transform: turn(angle) }], { angle: 80 }),
  'blur-out': exit(({ scale }) => [{ opacity: '1', filter: 'blur(0px)', scale: '1' }, { opacity: '0', filter: 'blur(12px)', scale: `${scale}` }], { scale: 1.05 }),
  'wipe-out': exit(() => [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 400, easing: 'standard' }),

  pulse: attention(({ scale }) => swing('scale', ['1', `${scale}`, '1']), { scale: 1.08, duration: 500 }),
  heartbeat: attention(({ scale }) => swing('scale', ['1', `${scale}`, '1', `${scale}`, '1', '1']), { scale: 1.15, duration: 900 }),
  bounce: attention(
    ({ move }) => [
      { translate: '0 0', easing: 'ease-out' },
      { translate: y(move(-1)), easing: 'ease-in', offset: 0.3 },
      { translate: '0 0', easing: 'ease-out', offset: 0.6 },
      { translate: y(move(-0.35)), easing: 'ease-in', offset: 0.8 },
      { translate: '0 0' },
    ],
    { distance: 24, duration: 800 },
  ),
  shake: attention(({ move }) => swing('translate', [0, -1, 1, -1, 1, -0.5, 0].map((ratio) => x(move(ratio)))), { distance: 8, duration: 500 }),
  nod: attention(({ move }) => swing('translate', [0, 1, 0, 1, 0].map((ratio) => y(move(ratio)))), { distance: 8, duration: 600 }),
  wiggle: attention(({ angle }) => swing('rotate', [0, -1, 1, -1, 1, -0.5, 0].map((ratio) => `${angle * ratio}deg`)), { angle: 10 }),
  tada: attention(
    ({ angle, scale }) =>
      [0, -1, 1, -1, 1, -1, 0].map((ratio, i) => ({
        rotate: `${angle * ratio}deg`,
        scale: i === 0 || i === 6 ? '1' : `${scale}`,
        easing: 'ease-in-out',
      })),
    { angle: 4, scale: 1.12, duration: 900 },
  ),
  jelly: attention(({ scale }) => {
    const squash = (ratio: number) => `${1 + (scale - 1) * ratio} ${1 - (scale - 1) * ratio}`;
    return swing('scale', [0, 1, -0.7, 0.45, -0.2, 0].map(squash));
  }, { scale: 1.2, duration: 800 }),
  flash: attention(() => ['1', '0.2', '1', '0.2', '1'].map((opacity) => ({ opacity, easing: 'ease-in-out' })), { duration: 1000 }),

  spin: loop(({ angle }) => [{ rotate: '0deg' }, { rotate: `${angle}deg` }], { angle: 360, duration: 1200 }),
  float: loop(({ move }) => swing('translate', ['0 0', y(move(-1)), '0 0']), { distance: 10, duration: 3000 }),
  sway: loop(({ angle }) => swing('rotate', [0, 1, 0, -1, 0].map((ratio) => `${angle * ratio}deg`)), { angle: 6, duration: 3000 }),
  breathe: loop(({ scale }) => swing('scale', ['1', `${scale}`, '1']), { scale: 1.06, duration: 3000 }),
  blink: loop(() => ['1', '0.35', '1'].map((opacity) => ({ opacity, easing: 'ease-in-out' })), { duration: 1600 }),
} satisfies Record<string, MotionPreset>;

export type MotionName = keyof typeof motionPresets;

function springy() {
  const easing = spring({ bounce: 0.4 });
  return { easing, duration: easing.duration };
}

/** 名前か、`definePreset()` で作ったもの。 */
export type MotionSource = MotionName | MotionPreset;

export function resolvePreset(source: MotionSource): MotionPreset {
  if (typeof source !== 'string') return source;
  if (!Object.hasOwn(motionPresets, source)) throw new Error(`動きのプリセットが見つかりません: ${source}`);
  return motionPresets[source];
}

/** 指定した大きさでの、実際のコマ。 */
export function framesOf(preset: MotionPreset, amount: MotionAmount): Frame[] {
  const { distance = preset.distance ?? 0, scale = preset.scale ?? 1, angle = preset.angle ?? 0 } = amount;
  const move = (ratio: number) => {
    if (typeof distance === 'number') return `${distance * ratio}px`;
    return ratio === 0 ? '0px' : ratio === 1 ? distance : `calc(${distance} * ${ratio})`;
  };
  return preset.frames({ move, scale, angle });
}
