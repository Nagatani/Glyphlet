/** プリセットを Web Animations API で動かす。React には依存しない。 */
import { easingToCss, isSpring, type Easing } from './easing';
import { framesOf, resolvePreset, type Frame, type MotionAmount, type MotionPreset, type MotionSource } from './presets';

export interface MotionTiming {
  /** 長さ（ミリ秒）。既定値はプリセットごとに違う。`spring()` を渡したときはバネの長さ */
  duration?: number;
  /** 始まるまでの時間（ミリ秒） */
  delay?: number;
  /** 緩急。名前、`[x1, y1, x2, y2]`、`spring()`、CSS の書式 */
  easing?: Easing;
  /** 回数。`Infinity` でくり返し続ける。既定値は 1（`loop` のプリセットは `Infinity`） */
  iterations?: number;
}

export interface MotionOptions extends MotionTiming, MotionAmount {
  /** 要素が複数のとき、1 つごとにずらす時間（ミリ秒） */
  stagger?: number;
  /** 動き始めるときに 1 回だけ呼ぶ。音を鳴らすときなどに使う。動きを減らす設定で動かないときも呼ぶ */
  onStart?: (() => void) | undefined;
}

export type MotionTarget = Element | Iterable<Element>;

export interface MotionControls {
  readonly animations: readonly Animation[];
  /** 終わると `true`、途中で取り消すと `false`。例外にはならない */
  readonly finished: Promise<boolean>;
  play(): void;
  pause(): void;
  /** 終わりまで飛ばす */
  finish(): void;
  /** 動きを取り除き、元の見た目に戻す */
  cancel(): void;
}

const running = new WeakMap<Element, { animation: Animation; frames: Frame[] }>();

const reducesMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** `linear()` に対応していないブラウザでは、行き過ぎて戻る動きで代用する。 */
const supportsLinear = () => typeof CSS === 'undefined' || !CSS.supports || CSS.supports('animation-timing-function', 'linear(0, 1)');
export const SPRING_FALLBACK = 'cubic-bezier(0.34, 1.3, 0.64, 1)';

export const toElements = (target: MotionTarget): Element[] => (Symbol.iterator in target ? [...target] : [target]);

/** 止めた動きも含めて操作できる形にまとめる。 */
export function controlsOf(animations: readonly Animation[]): MotionControls {
  return {
    animations,
    finished: Promise.all(animations.map((animation) => animation.finished)).then(
      () => true,
      () => false,
    ),
    play: () => animations.forEach((animation) => animation.play()),
    pause: () => animations.forEach((animation) => animation.pause()),
    finish: () =>
      animations.forEach((animation) => {
        // くり返し続ける動きには終わりがなく、finish() が例外になる
        if (animation.effect?.getComputedTiming().endTime === Infinity) animation.cancel();
        else animation.finish();
      }),
    cancel: () => animations.forEach((animation) => animation.cancel()),
  };
}

type FrameKey = Exclude<keyof Frame, 'offset' | 'easing'>;
const keysOf = (frames: readonly Frame[]) =>
  [...new Set(frames.flatMap((frame) => Object.keys(frame)))].filter((key) => key !== 'offset' && key !== 'easing') as FrameKey[];

/** 動いている途中で別の動きに替えるとき、今の見た目から続ける。 */
function continueFrom(element: Element, previous: readonly Frame[], frames: readonly Frame[]): Frame[] {
  const style = getComputedStyle(element);
  const first = { ...frames[0] };
  const last = { ...frames.at(-1) };
  for (const key of keysOf([...previous, ...frames])) {
    const now = style[key];
    if (!now) continue;
    first[key] = now;
    last[key] ??= key === 'opacity' ? '1' : 'none';
  }
  return [first, ...frames.slice(1, -1), last];
}

/** 登場と退場は、動きを減らす設定では濃さの変化だけにする。注目とくり返しは動かさない。 */
export function reducedFrames({ group }: MotionPreset): Frame[] | null {
  if (group === 'enter') return [{ opacity: '0' }, { opacity: '1' }];
  if (group === 'exit') return [{ opacity: '1' }, { opacity: '0' }];
  return null;
}
export const REDUCED_DURATION = 150;

export function timingOf(preset: MotionPreset, options: MotionTiming) {
  const easing = options.easing ?? preset.easing;
  return {
    duration: options.duration ?? (options.easing && isSpring(options.easing) ? options.easing.duration : preset.duration),
    delay: options.delay ?? 0,
    easing,
    iterations: options.iterations ?? (preset.group === 'loop' ? Infinity : 1),
    // 退場は、要素を取り除くまで消えたままにする
    fill: preset.group === 'exit' ? ('both' as const) : ('backwards' as const),
  };
}

/** 1 つの要素を動かし始める。動かせないときは `null`。 */
export function start(element: Element, source: MotionSource, options: MotionOptions = {}, index = 0): Animation | null {
  const preset = resolvePreset(source);
  const reduced = reducesMotion();
  let frames = reduced ? reducedFrames(preset) : framesOf(preset, options);
  const { easing, ...timing } = timingOf(preset, options);
  const css = isSpring(easing) && !supportsLinear() ? SPRING_FALLBACK : easingToCss(easing);

  const previous = running.get(element);
  const transition = preset.group === 'enter' || preset.group === 'exit';
  if (frames && transition && previous?.animation.playState === 'running') {
    frames = continueFrom(element, previous.frames, frames);
  }
  previous?.animation.cancel();
  running.delete(element);
  // jsdom など、対応していない環境では何もしない
  if (!frames || typeof element.animate !== 'function') return null;

  const animation = element.animate(frames as Keyframe[], {
    ...timing,
    ...(reduced ? { duration: REDUCED_DURATION, easing: 'linear', iterations: 1 } : { easing: css }),
    delay: timing.delay + (options.stagger ?? 0) * index,
  });
  running.set(element, { animation, frames });
  return animation;
}

/** 遅らせた動きには、その分だけ遅らせて知らせる。始まる前に取り消されたら知らせない。 */
function notifyStart(controls: MotionControls, { onStart, delay = 0 }: MotionOptions): MotionControls {
  if (!onStart) return controls;
  if (delay <= 0) {
    onStart();
    return controls;
  }
  const timer = setTimeout(onStart, delay);
  void controls.finished.then((done) => done || clearTimeout(timer));
  return controls;
}

/** プリセットで要素を動かす。同じ要素で前の動きが続いていれば、置き換える。 */
export function animate(target: MotionTarget, preset: MotionSource, options: MotionOptions = {}): MotionControls {
  const controls = controlsOf(toElements(target).flatMap((element, index) => start(element, preset, options, index) ?? []));
  return notifyStart(controls, options);
}

export interface InViewOptions extends MotionOptions {
  /** 画面の端からどれだけ入ったら動かすか。`IntersectionObserver` の `rootMargin`。既定値 `'0px'` */
  margin?: string;
}

const setFrames = (animation: Animation, frames: readonly Frame[]) => (animation.effect as KeyframeEffect).setKeyframes(frames as Keyframe[]);

/** スクロールして見えたときに、1 回だけ動かす。登場の動きでは、それまで隠しておく。`onStart` は、最初の要素が見えたときに呼ぶ。 */
export function animateInView(target: MotionTarget, preset: MotionSource, options: InViewOptions = {}): MotionControls {
  const { margin = '0px', stagger = 0, ...rest } = options;
  const { group } = resolvePreset(preset);
  const waiting = new Map<Element, { animation: Animation; frames: Frame[] }>();
  for (const element of toElements(target)) {
    const animation = start(element, preset, rest);
    if (!animation) continue;
    animation.pause();
    waiting.set(element, { animation, frames: running.get(element)!.frames });
    // 最初のコマで待つと、画面の外へずれた要素が「見えた」と判定されない。元の位置で隠して待つ
    setFrames(animation, group === 'enter' ? [{ opacity: '0' }, { opacity: '0' }] : []);
  }
  const controls = controlsOf([...waiting.values()].map(({ animation }) => animation));
  if (waiting.size === 0) return controls;
  let started = false;
  const observer = new IntersectionObserver(
    (entries) => {
      // 同時に見えたものだけを、順にずらす
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach(({ target: element }, index) => {
          observer.unobserve(element);
          const { animation, frames } = waiting.get(element)!;
          waiting.delete(element);
          setFrames(animation, frames);
          animation.effect?.updateTiming({ delay: (rest.delay ?? 0) + stagger * index });
          animation.play();
        });
      if (!started && waiting.size < controls.animations.length) {
        started = true;
        notifyStart(controls, rest);
      }
    },
    { rootMargin: margin },
  );
  for (const element of waiting.keys()) observer.observe(element);
  const stop = (action: () => void) => () => {
    observer.disconnect();
    action();
  };
  return { ...controls, finish: stop(controls.finish), cancel: stop(controls.cancel) };
}

/** SVG の線を、描くように現す。アイコンやイラストのルートの `<svg>` を渡す。 */
export function draw(svg: Element, { duration = 800, delay = 0, easing = 'ease-in-out', stagger = 80, onStart }: Omit<MotionOptions, keyof MotionAmount | 'iterations'> = {}): MotionControls {
  if (reducesMotion() || typeof svg.animate !== 'function') return notifyStart(controlsOf([]), { onStart, delay });
  const css = isSpring(easing) && !supportsLinear() ? SPRING_FALLBACK : easingToCss(easing);
  const shapes = [...svg.querySelectorAll<SVGGeometryElement>('path, circle, rect, ellipse, line, polyline, polygon')];
  const controls = controlsOf(
    shapes.map((shape, index) => {
      const timing = { duration, delay: delay + stagger * index, easing: css, fill: 'backwards' } as const;
      const style = getComputedStyle(shape);
      if (style.stroke === 'none') return shape.animate([{ opacity: 0 }, { opacity: style.opacity }], timing);
      const length = shape.pathLength.baseVal || shape.getTotalLength();
      // 丸い線端の点が先に見えないよう、少し余分にずらす
      const dash = `${length}px ${length * 2}px`;
      return shape.animate(
        [
          { strokeDasharray: dash, strokeDashoffset: `${length * 1.01}px` },
          { strokeDasharray: dash, strokeDashoffset: '0px' },
        ],
        timing,
      );
    }),
  );
  return notifyStart(controls, { onStart, delay });
}
