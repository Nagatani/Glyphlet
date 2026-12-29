import { motionPresets, motionToCss, spring, type MotionName, type MotionOptions, type SpringOptions } from '../lib/motion';
import { isSpring, type Easing } from '../lib/motion/easing';

/** 編集画面で選んだ内容。プリセットの既定値と同じ項目は持たない。 */
export interface MotionDraft extends Omit<MotionOptions, 'easing'> {
  easing?: Exclude<Easing, { css: string }>;
  /** 指定すると、`easing` の代わりにバネで動かす */
  spring?: SpringOptions;
}

export function toOptions({ spring: params, ...rest }: MotionDraft): MotionOptions {
  return params ? { ...rest, easing: spring(params) } : rest;
}

const literal = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(literal).join(', ')}]`;
  if (typeof value === 'object' && value) {
    return `{ ${Object.entries(value).map(([key, item]) => `${key}: ${literal(item)}`).join(', ')} }`;
  }
  return typeof value === 'string' ? `'${value}'` : String(value);
};

function optionsSource({ spring: params, ...rest }: MotionDraft): string {
  const entries = Object.entries(rest)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${literal(value)}`);
  if (params) entries.push(`easing: spring(${literal(params)})`);
  return entries.length > 0 ? `{ ${entries.join(', ')} }` : '';
}

/** 選んだ動きを、そのまま貼り付けて使えるコードにする。 */
export function motionCode(name: MotionName, draft: MotionDraft) {
  const { group } = motionPresets[name];
  const options = optionsSource(draft);
  const springImport = draft.spring ? ', spring' : '';
  const script = `import { animate${springImport} } from 'glyphlet/motion';\n\nanimate(element, '${name}'${options && `, ${options}`});`;
  const extra = draft.spring ? `import { spring } from 'glyphlet/motion';\n` : '';
  const react =
    group === 'exit'
      ? `${extra}import { Presence } from 'glyphlet/motion/react';\n\n<Presence show={open} exit="${name}"${options && ` exitOptions={${options}}`}>\n  …\n</Presence>`
      : `${extra}import { Motion } from 'glyphlet/motion/react';\n\n<Motion preset="${name}"${group === 'attention' ? ' when="hover"' : ''}${options && ` options={${options}}`}>\n  …\n</Motion>`;
  return { script, react, css: motionToCss(name, toOptions(draft)).trimEnd() };
}

/** 曲線を描くための点。x は 0〜1 の時間、y は 0（始まり）〜1（終わり）。 */
export function springPoints(params: SpringOptions): [x: number, y: number][] {
  const easing = spring(params);
  if (!isSpring(easing)) return [];
  const values = easing.css.slice('linear('.length, -1).split(', ').map(Number);
  return values.map((value, i) => [i / (values.length - 1), value]);
}
