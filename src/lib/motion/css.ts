/** プリセットを、JavaScript なしで使える CSS に書き出す。 */
import { REDUCED_DURATION, reducedFrames, SPRING_FALLBACK, timingOf, type MotionTiming } from './animate';
import { easingToCss, isSpring } from './easing';
import { framesOf, resolvePreset, type Frame, type MotionAmount, type MotionSource } from './presets';

export interface MotionCssOptions extends MotionTiming, MotionAmount {
  /** クラスとキーフレームの名前。既定値は `motion-<プリセット名>` */
  name?: string;
}

const kebab = (text: string) => text.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

function keyframes(name: string, frames: readonly Frame[]): string {
  const last = frames.length - 1;
  // offset を省いたコマは、前後の決まった位置の間に等間隔で置く
  const offsets = frames.map(({ offset }, i) => offset ?? (i === 0 ? 0 : i === last ? 1 : undefined));
  const lines = frames.map(({ offset: _, easing, ...values }, i) => {
    let at = offsets[i];
    if (at === undefined) {
      let from = i;
      let to = i;
      while (offsets[from] === undefined) from -= 1;
      while (offsets[to] === undefined) to += 1;
      at = offsets[from]! + ((offsets[to]! - offsets[from]!) * (i - from)) / (to - from);
    }
    const body = Object.entries(values).map(([key, value]) => `${kebab(key)}: ${value};`);
    if (easing && i < last) body.push(`animation-timing-function: ${easing};`);
    return `  ${Math.round(at * 10000) / 100}% { ${body.join(' ')} }\n`;
  });
  return `@keyframes ${name} {\n${lines.join('')}}\n`;
}

/** 動きを付けるクラスと `@keyframes` を、動きを減らす設定への対応も含めて返す。 */
export function motionToCss(source: MotionSource, options: MotionCssOptions = {}): string {
  const name = options.name ?? (typeof source === 'string' ? `motion-${source}` : 'motion-custom');
  const preset = resolvePreset(source);
  const { duration, delay, easing, iterations, fill } = timingOf(preset, options);
  const count = iterations === Infinity ? 'infinite' : iterations;
  const base = (curve: string) => `${name} ${duration}ms ${curve} ${delay}ms ${count} ${fill}`;
  // linear() を読めないブラウザは 2 行目だけを無視する
  const rule = isSpring(easing)
    ? `  animation: ${base(SPRING_FALLBACK)};\n  animation-timing-function: ${easing.css};\n`
    : `  animation: ${base(easingToCss(easing))};\n`;
  const reduced = reducedFrames(preset);
  return `.${name} {\n${rule}}\n\n${keyframes(name, framesOf(preset, options))}\n@media (prefers-reduced-motion: reduce) {
  .${name} { animation: ${reduced ? `${name}-reduced ${REDUCED_DURATION}ms linear ${delay}ms ${fill}` : 'none'}; }
}\n${reduced ? `\n${keyframes(`${name}-reduced`, reduced)}` : ''}`;
}
