import {
  createElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from 'react';
import { animate, animateInView, type MotionControls, type MotionOptions } from './animate';
import type { MotionSource } from './presets';

/** 描画中に読まない値を、常に新しいものにしておく。 */
function useLatest<T>(value: T): RefObject<T> {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}

/** 好きなときに動かす。`ref` を付けた要素が動き、外れるときに止まる。 */
export function useMotion<T extends Element = HTMLElement>() {
  const ref = useRef<T>(null);
  const controls = useRef<MotionControls | null>(null);
  useEffect(() => () => controls.current?.cancel(), []);
  const play = useCallback((preset: MotionSource, options?: MotionOptions): MotionControls => {
    controls.current = animate(ref.current ?? [], preset, options);
    return controls.current;
  }, []);
  return { ref, play };
}

interface ElementProps extends HTMLAttributes<HTMLElement> {
  /** 描画する要素。既定値 `div` */
  as?: keyof HTMLElementTagNameMap;
  children?: ReactNode;
}

export interface MotionProps extends ElementProps {
  preset: MotionSource;
  /** `mount` は表示したとき、`view` はスクロールして見えたとき、`hover` は指したときとフォーカスしたとき。既定値 `mount` */
  when?: 'mount' | 'view' | 'hover';
  options?: MotionOptions;
}

/** 中身に動きを付ける。`preset` を変えると、新しい動きを始める。 */
export function Motion({ preset, when = 'mount', options, as = 'div', onPointerEnter, onFocus, ...props }: MotionProps) {
  const ref = useRef<HTMLElement>(null);
  const controls = useRef<MotionControls | null>(null);
  const latest = useLatest(options);
  useLayoutEffect(() => {
    if (when !== 'hover') {
      controls.current = (when === 'view' ? animateInView : animate)(ref.current!, preset, latest.current);
    }
    return () => controls.current?.cancel();
  }, [preset, when, latest]);
  const play = () => {
    if (when === 'hover') controls.current = animate(ref.current!, preset, latest.current);
  };
  return createElement(as, {
    ...props,
    ref,
    onPointerEnter: (event) => {
      onPointerEnter?.(event);
      if (event.pointerType !== 'touch') play();
    },
    onFocus: (event) => {
      onFocus?.(event);
      play();
    },
  } as HTMLAttributes<HTMLElement> & { ref: RefObject<HTMLElement | null> });
}

export interface PresenceProps extends ElementProps {
  /** 表示するか。`false` にすると、退場の動きが終わってから取り除く */
  show: boolean;
  /** 登場の動き。既定値 `fade-in` */
  enter?: MotionSource;
  /** 退場の動き。既定値 `fade-out` */
  exit?: MotionSource;
  options?: MotionOptions;
  exitOptions?: MotionOptions;
}

/** 表示と非表示に、登場と退場の動きを付ける。 */
export function Presence({ show, enter = 'fade-in', exit = 'fade-out', options, exitOptions, as = 'div', ...props }: PresenceProps) {
  const ref = useRef<HTMLElement>(null);
  const [present, setPresent] = useState(show);
  if (show && !present) setPresent(true);
  const latest = useLatest({ enter, exit, options, exitOptions });
  useLayoutEffect(() => {
    if (!ref.current) return;
    const { enter, exit, options, exitOptions } = latest.current;
    let active = true;
    if (show) animate(ref.current, enter, options);
    else void animate(ref.current, exit, exitOptions).finished.then(() => active && setPresent(false));
    return () => {
      active = false;
    };
  }, [show, latest]);
  if (!present) return null;
  // 消えていく間は、操作も読み上げもできないようにする
  return createElement(as, { ...props, inert: !show || props.inert, ref } as HTMLAttributes<HTMLElement> & { ref: RefObject<HTMLElement | null> });
}
