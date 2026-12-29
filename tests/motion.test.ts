import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { motionCatalog } from '../src/assets/catalog';
import { motionCode, toOptions } from '../src/catalog/motion-code';
import {
  animate,
  definePreset,
  easings,
  easingToCss,
  motionPresets,
  motionToCss,
  spring,
  type MotionName,
  type MotionPreset,
} from '../src/lib/motion';
import { framesOf } from '../src/lib/motion/presets';
import { Motion, Presence } from '../src/lib/motion/react';

const presets = Object.entries(motionPresets) as [MotionName, MotionPreset][];

/** Web Animations API の、このテストで使う部分だけをまねる。 */
function fakeElement() {
  const calls: { frames: Keyframe[]; timing: KeyframeAnimationOptions; cancel: ReturnType<typeof vi.fn> }[] = [];
  const element = {
    animate(frames: Keyframe[], timing: KeyframeAnimationOptions) {
      const cancel = vi.fn();
      calls.push({ frames, timing, cancel });
      return { cancel, playState: 'running', finished: Promise.resolve() };
    },
  } as unknown as Element;
  return { element, calls };
}

afterEach(() => vi.unstubAllGlobals());

describe('緩急', () => {
  it('名前・制御点・CSS の書式を、CSS に変える', () => {
    expect(easingToCss('linear')).toBe('linear');
    expect(easingToCss('standard')).toBe('cubic-bezier(0.2, 0, 0, 1)');
    expect(easingToCss([0.3, -0.5, 0.7, 1.5])).toBe('cubic-bezier(0.3, -0.5, 0.7, 1.5)');
    expect(easingToCss('steps(4)')).toBe('steps(4)');
    for (const name of Object.keys(easings)) expect(easingToCss(name)).toMatch(/^(linear|cubic-bezier\(.+\))$/);
  });

  it('CSS が受け付けない制御点を断る', () => {
    expect(() => easingToCss([1.2, 0, 0, 1])).toThrow(RangeError);
    expect(() => easingToCss([0, Number.NaN, 0, 1])).toThrow(RangeError);
  });

  it('バネは 0 から始まって 1 で終わり、弾みの分だけ行き過ぎる', () => {
    const values = (bounce: number) => spring({ bounce }).css.slice(7, -1).split(', ').map(Number);
    for (const bounce of [0, 0.3, 0.8]) {
      const points = values(bounce);
      expect(points[0]).toBe(0);
      expect(points.at(-1)).toBe(1);
      // 最後に目に見える段差が出ない
      expect(Math.abs(points.at(-2)! - 1)).toBeLessThan(0.005);
    }
    expect(Math.max(...values(0))).toBe(1);
    expect(Math.max(...values(0.3))).toBeGreaterThan(1.01);
    expect(Math.max(...values(0.8))).toBeGreaterThan(Math.max(...values(0.3)));
    expect(() => spring({ bounce: 1 })).toThrow(RangeError);
    expect(() => spring({ duration: 0 })).toThrow(RangeError);
  });
});

describe('プリセット', () => {
  it('カタログとプリセットが 1 対 1 で対応する', () => {
    expect(motionCatalog.map(({ name }) => name)).toEqual(Object.keys(motionPresets));
  });

  it.each(presets)('%s は、始まりか終わりが元の見た目になる', (_, preset) => {
    const frames = framesOf(preset, {});
    const neutral = { opacity: /^1$/, translate: /^0(px)? 0(px)?$/, rotate: /^-?0deg$/, scale: /^1( 1)?$/, transform: /rotateX\(0deg\)/, filter: /blur\(0px\)/, clipPath: /^inset\(0 0 0 0\)$/ };
    const check = (frame: object) => {
      for (const [key, pattern] of Object.entries(neutral)) {
        const value = (frame as Record<string, string>)[key];
        if (value !== undefined) expect(value, key).toMatch(pattern);
      }
    };
    if (preset.group !== 'exit') {
      // spin は 1 回転して元に戻る
      if (framesOf(preset, {}).at(-1)!.rotate !== '360deg') check(frames.at(-1)!);
    }
    if (preset.group !== 'enter') check(frames[0]!);
  });

  it('動きの大きさを、数値と CSS の長さで変えられる', () => {
    const first = (distance: number | string) => framesOf(motionPresets['fade-down'], { distance })[0]!.translate;
    expect(first(40)).toBe('0 -40px');
    expect(first('2rem')).toBe('0 calc(2rem * -1)');
  });
});

describe('animate', () => {
  it('プリセットの既定値で動かし、指定で上書きできる', () => {
    const { element, calls } = fakeElement();
    animate(element, 'fade-up');
    expect(calls[0]!.timing).toMatchObject({ duration: 400, delay: 0, iterations: 1, fill: 'backwards', easing: 'cubic-bezier(0.05, 0.7, 0.1, 1)' });
    animate(element, 'pulse', { duration: 900, easing: [0, 0, 1, 1], iterations: 3 });
    expect(calls[0]!.cancel).toHaveBeenCalled();
    expect(calls[1]!.timing).toMatchObject({ duration: 900, iterations: 3, easing: 'cubic-bezier(0, 0, 1, 1)' });
  });

  it('退場は消えたまま保ち、くり返しは続け、バネは長さも決める', () => {
    const timing = (...args: [MotionName, object?]) => {
      const { element, calls } = fakeElement();
      animate(element, ...args);
      return calls[0]!.timing;
    };
    expect(timing('fade-out').fill).toBe('both');
    expect(timing('spin').iterations).toBe(Infinity);
    const easing = spring({ bounce: 0.5 });
    expect(timing('fade-up', { easing })).toMatchObject({ duration: easing.duration, easing: easing.css });
    expect(timing('fade-up', { easing, duration: 100 }).duration).toBe(100);
  });

  it('複数の要素を順にずらし、終わりを待てる', async () => {
    const items = [fakeElement(), fakeElement(), fakeElement()];
    const controls = animate(items.map(({ element }) => element), 'fade-in', { delay: 100, stagger: 50 });
    expect(items.map(({ calls }) => calls[0]!.timing.delay)).toEqual([100, 150, 200]);
    expect(await controls.finished).toBe(true);
  });

  it('動き始めるときに 1 回だけ知らせ、始まる前に取り消せば知らせない', async () => {
    vi.useFakeTimers();
    const onStart = vi.fn();
    animate([fakeElement().element, fakeElement().element], 'pop-in', { onStart, stagger: 40 });
    expect(onStart).toHaveBeenCalledTimes(1);
    animate(fakeElement().element, 'pop-in', { onStart, delay: 200 });
    await vi.advanceTimersByTimeAsync(199);
    expect(onStart).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(onStart).toHaveBeenCalledTimes(2);

    const canceled = { animate: () => ({ cancel() {}, playState: 'running', finished: Promise.reject(new Error('取り消し')) }) } as unknown as Element;
    animate(canceled, 'pop-in', { onStart, delay: 200 });
    await vi.advanceTimersByTimeAsync(500);
    expect(onStart).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it('動きを減らす設定では、登場と退場を濃さだけにし、ほかは動かさない', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { element, calls } = fakeElement();
    animate(element, 'slide-up');
    expect(calls[0]!.frames).toEqual([{ opacity: '0' }, { opacity: '1' }]);
    animate(element, 'shake');
    animate(element, 'spin');
    expect(calls).toHaveLength(1);
    expect(calls[0]!.cancel).toHaveBeenCalled();
  });

  it('自作のプリセットを使え、知らない名前と対応していない環境を扱える', async () => {
    const { element, calls } = fakeElement();
    const custom = definePreset({ group: 'enter', duration: 300, easing: 'ease', distance: 10, frames: ({ move }) => [{ translate: `${move(1)} 0` }, { translate: '0 0' }] });
    animate(element, custom, { distance: 5 });
    expect(calls[0]!.frames[0]).toEqual({ translate: '5px 0' });
    expect(() => animate(element, 'nope' as MotionName)).toThrow('nope');
    expect(() => animate(element, 'constructor' as MotionName)).toThrow('constructor');
    expect(await animate({} as Element, 'fade-in').finished).toBe(true);
  });
});

describe('CSS への書き出し', () => {
  it.each(presets)('%s を、動きを減らす設定も含めて書き出す', (name) => {
    const css = motionToCss(name);
    expect(css).toContain(`.motion-${name} {`);
    expect(css).toContain(`@keyframes motion-${name} {`);
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).not.toMatch(/undefined|NaN|clipPath/);
    expect(css.split('{').length).toBe(css.split('}').length);
  });

  it('コマの位置を補い、バネには代わりの緩急を添える', () => {
    const css = motionToCss('pop-in', { name: 'badge' });
    expect(css).toMatch(/\.badge \{\n {2}animation: badge \d+ms cubic-bezier\(.+\) 0ms 1 backwards;\n {2}animation-timing-function: linear\(/);
    expect(css).toMatch(/ 0% .*\n {2}30% .*\n {2}100% /);
    expect(motionToCss('shake')).toContain('16.67% {');
  });
});

describe('カタログのコード', () => {
  it('変えた項目だけを書き、バネは spring() で書く', () => {
    expect(motionCode('fade-up', {}).script).toContain("animate(element, 'fade-up');");
    expect(motionCode('fade-up', { duration: 600, easing: [0.1, 0.2, 0.3, 1] }).script).toContain("animate(element, 'fade-up', { duration: 600, easing: [0.1, 0.2, 0.3, 1] });");
    const draft = { spring: { bounce: 0.5, duration: 300 } };
    expect(motionCode('zoom-in', draft).script).toContain("import { animate, spring } from 'glyphlet/motion';");
    expect(motionCode('zoom-in', draft).react).toContain('options={{ easing: spring({ bounce: 0.5, duration: 300 }) }}');
    expect(motionCode('zoom-out', {}).react).toContain('<Presence show={open} exit="zoom-out">');
    expect(toOptions(draft).easing).toEqual(spring(draft.spring));
  });
});

describe('React', () => {
  it('サーバー側でも、要素と属性をそのまま描画する', () => {
    expect(renderToStaticMarkup(createElement(Motion, { preset: 'fade-up', as: 'li', className: 'a' }, '本文'))).toBe('<li class="a">本文</li>');
    expect(renderToStaticMarkup(createElement(Presence, { show: true }, '本文'))).toBe('<div>本文</div>');
    expect(renderToStaticMarkup(createElement(Presence, { show: false }, '本文'))).toBe('');
  });
});
