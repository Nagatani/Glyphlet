/**
 * Plucklet の音色をかたどったアイコンセットを作る。
 * Modern・Retro・Cyberpunk・Wa・Showa は `src/assets/sets/` の専用の原画から、Organic はマスター SVG の線画を筆の形にして作る。
 */
import { flattenShape, type Point, type Shape } from './geometry.ts';
import { cyberpunkArt } from '../src/assets/sets/cyberpunk.ts';
import { modernArt } from '../src/assets/sets/modern.ts';
import { retroArt, retroParts } from '../src/assets/sets/retro.ts';
import { showaArt } from '../src/assets/sets/showa.ts';
import { waArt } from '../src/assets/sets/wa.ts';
import { move } from './shapes.ts';
import { shapesIn } from './source.ts';

export const SET_NAMES = ['modern', 'organic', 'retro', 'cyberpunk', 'wa', 'showa'] as const;
export type SetName = (typeof SET_NAMES)[number];

interface Line {
  points: Point[];
  closed: boolean;
}

const round = (value: number) => String(Math.round(value * 100) / 100 || 0).replace(/^(-?)0\./, '$1.');
const pair = (x: number, y: number) => `${round(x)} ${round(y)}`.replace(' -', '-');
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lengthOf = (points: Point[]) => points.reduce((sum, point, i) => (i ? sum + distance(points[i - 1]!, point) : 0), 0);

function linesOf(shapes: Shape[]): Line[] {
  return shapes.flatMap((shape) =>
    flattenShape(shape).map((points) => ({
      points,
      closed: points.length > 3 && distance(points[0]!, points.at(-1)!) < 0.2,
    })),
  );
}

// ---------- Organic：筆。太さがゆらぎ、線の端が細くなる ----------

/** 名前から決まる乱数。生成するたびに形が変わらないようにする。 */
function seeded(text: string): () => number {
  let state = 2166136261;
  for (const char of text) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = Math.imul(state ^ (state >>> 15), 2246822507);
    state = Math.imul(state ^ (state >>> 13), 3266489909);
    return ((state ^= state >>> 16) >>> 0) / 2 ** 32;
  };
}

/** 始点からの長さで折れ線上の点を求める。 */
function pointAt(points: Point[], at: number): Point {
  let rest = at;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1]!, points[i]!];
    const step = distance(a, b);
    if (rest <= step && step > 0) {
      const t = rest / step;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    rest -= step;
  }
  return points.at(-1)!;
}

/** 折れ線の角を避けず必ず通るように、点を選び直す。 */
function resample({ points }: Line, gap: number): Point[] {
  const result: Point[] = [points[0]!];
  let run: Point[] = [points[0]!];
  const flush = () => {
    const total = lengthOf(run);
    const count = Math.max(1, Math.round(total / gap));
    for (let i = 1; i <= count; i++) result.push(pointAt(run, (total * i) / count));
    run = [run.at(-1)!];
  };
  for (let i = 1; i < points.length; i++) {
    run.push(points[i]!);
    const [a, b, c] = [points[i - 1]!, points[i]!, points[i + 1]];
    if (!c) break;
    const turn = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) > 0.6) flush();
  }
  flush();
  return result;
}

const smooth = (points: Point[]): string => {
  // 各点を制御点、点どうしの中点を通過点にした、なめらかな閉曲線
  const middle = (i: number): Point => {
    const [a, b] = [points[i % points.length]!, points[(i + 1) % points.length]!];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  let [x, y] = middle(points.length - 1).map((value) => Math.round(value * 100) / 100) as [number, number];
  let d = `M${pair(x, y)}q`;
  points.forEach(([cx, cy], i) => {
    const [nx, ny] = middle(i).map((value) => Math.round(value * 100) / 100) as [number, number];
    d += `${i ? ' ' : ''}${pair(cx - x, cy - y)} ${pair(nx - x, ny - y)}`;
    [x, y] = [nx, ny];
  });
  return `${d}z`;
};

function brush(line: Line, random: () => number): string {
  const total = lengthOf(line.points);
  if (total < 0.5) {
    const [x, y] = line.points[0]!;
    return `M${pair(x - 0.7, y)}a.7.6 0 1 0 1.4 0a.7.6 0 1 0-1.4 0z`;
  }
  const spine = resample(line, total < 8 ? 1.4 : 2.2);
  // 閉じた形は、描き始めに少し重ねて筆で描いた輪にする
  if (line.closed) spine.push(...resample({ points: line.points, closed: false }, 2.2).slice(1, 2));
  const [phase, wave] = [random() * 6.28, 0.32 + random() * 0.16];
  const drift = [random() * 6.28, random() * 6.28];
  const left: Point[] = [];
  const right: Point[] = [];
  spine.forEach((point, i) => {
    const before = spine[Math.max(0, i - 1)]!;
    const after = spine[Math.min(spine.length - 1, i + 1)]!;
    const size = distance(before, after) || 1;
    const normal: Point = [-(after[1] - before[1]) / size, (after[0] - before[0]) / size];
    const t = i / (spine.length - 1);
    const taper = 0.25 + 0.75 * Math.min(1, t * 4 + 0.35, (1 - t) * 3);
    const width = (0.5 + 0.34 * Math.sin(phase + i * wave * 2)) * taper;
    const sway = total > 12 ? 0.28 : 0.12;
    const [x, y] = [point[0] + sway * Math.sin(drift[0]! + i * 0.9), point[1] + sway * Math.sin(drift[1]! + i * 0.8)];
    left.push([x + normal[0] * width, y + normal[1] * width]);
    right.unshift([x - normal[0] * width, y - normal[1] * width]);
  });
  return smooth([...left, ...right]);
}

function organic(name: string, tone: string, line: string): string {
  const random = seeded(name);
  const strokes = linesOf(shapesIn(line)).map((item) => brush(item, random));
  return `${tone.replace('opacity="0.2"', 'opacity="0.16"')}<path d="${strokes.join('')}"/>`;
}

// ---------- Retro：16×16 のドット絵 ----------

const DOTS = 16;
const DOT = 24 / DOTS;
const ART = DOTS - 2;
type Bitmap = Set<number>;

/** 部品を、指定した位置で原画に重ねる。`.` は下の絵を残し、`o` は消す。 */
function overlay(name: string, art: string[][], at: string, part = ''): void {
  const [left, top] = at.split(',').map(Number);
  const rows = retroParts[part]?.trim().split('\n');
  if (!rows || !Number.isInteger(left) || !Number.isInteger(top)) throw new Error(`${name}: 重ね方が正しくありません: ${at} ${part}`);
  rows.forEach((row, y) =>
    [...row].forEach((dot, x) => {
      if (dot === '.') return;
      if (art[top! + y]?.[left! + x] === undefined) throw new Error(`${name}: ${part} が 14×14 からはみ出します`);
      art[top! + y]![left! + x] = dot === 'o' ? '.' : dot;
    }),
  );
}

/** 原画を 14×14 の文字の表にする。左半分だけの行、行数の不足、ほかの原画の参照を展開する。 */
export function readArt(name: string): string[][] {
  const source = retroArt[name] ?? retroParts[name];
  if (!source) throw new Error(`Retro の原画がありません: ${name}`);
  // `@on 下の絵 x,y 部品 …`：部品を重ねる
  if (source.startsWith('@on ')) {
    const [, base, ...marks] = source.split(' ');
    const art = readArt(base!);
    for (let i = 0; i < marks.length; i += 2) overlay(name, art, marks[i]!, marks[i + 1]);
    return art;
  }
  const reference = source.match(/^@([\w-]+) ([\w-]+)$/);
  if (reference) {
    const art = readArt(reference[2]!);
    switch (reference[1]) {
      case 'flip-x':
        return art.map((row) => row.toReversed());
      case 'flip-y':
        return art.toReversed();
      case 'rotate':
        return art.map((row, y) => row.map((_, x) => art[ART - 1 - x]![y]!));
      case 'slash':
        // 斜線の両側を 1 ドットずつ空けて、下の絵と切り離す
        return art.map((row, y) =>
          row.map((dot, x) => (x === y || x === y + 1 ? '#' : x === y - 1 || x === y + 2 ? '.' : dot)),
        );
      default:
        throw new Error(`${name}: 未知の指定です: ${source}`);
    }
  }
  const rows = source.trim().split('\n').map((row) => (row.length === ART / 2 ? row + [...row].reverse().join('') : row));
  const wrong = rows.findIndex((row) => row.length !== ART || /[^#+.]/.test(row));
  if (wrong >= 0 || rows.length > ART) throw new Error(`${name}: ${wrong + 1} 行目の大きさか文字が正しくありません`);
  const top = Math.floor((ART - rows.length) / 2);
  return Array.from({ length: ART }, (_, y) => [...(rows[y - top] ?? '.'.repeat(ART))]);
}

/** ドットの集まりの輪郭をたどり、1 つのパスにする。 */
export function trace(bitmap: Bitmap): string {
  const has = (x: number, y: number) => x >= 0 && y >= 0 && x < DOTS && y < DOTS && bitmap.has(y * DOTS + x);
  const edges = new Map<string, Array<[number, number]>>();
  const add = (x: number, y: number, dx: number, dy: number) => {
    const key = `${x},${y}`;
    edges.set(key, [...(edges.get(key) ?? []), [dx, dy]]);
  };
  for (const dot of [...bitmap].sort((a, b) => a - b)) {
    const [x, y] = [dot % DOTS, Math.floor(dot / DOTS)];
    if (!has(x, y - 1)) add(x, y, 1, 0);
    if (!has(x + 1, y)) add(x + 1, y, 0, 1);
    if (!has(x, y + 1)) add(x + 1, y + 1, -1, 0);
    if (!has(x - 1, y)) add(x, y + 1, 0, -1);
  }
  let d = '';
  for (const [start] of edges) {
    while (edges.get(start)?.length) {
      let [x, y] = start.split(',').map(Number) as [number, number];
      d += `M${pair(x * DOT, y * DOT)}`;
      let direction: [number, number] | undefined;
      let run = 0;
      const flush = () => {
        if (direction) d += direction[0] ? `h${round(run * direction[0] * DOT)}` : `v${round(run * direction[1] * DOT)}`;
      };
      do {
        const options = edges.get(`${x},${y}`)!;
        // 角だけで接するドットは別の輪郭として扱う（右へ曲がる方を選ぶ）
        const right = options.findIndex(([dx, dy]) => direction && dx === -direction[1] && dy === direction[0]);
        const [next] = options.splice(Math.max(0, right), 1);
        if (direction && next![0] === direction[0] && next![1] === direction[1]) run++;
        else {
          flush();
          direction = next!;
          run = 1;
        }
        x += next![0];
        y += next![1];
      } while (`${x},${y}` !== start);
      d += 'z';
    }
  }
  return d;
}

function retro(name: string): string {
  const dots = (mark: string): Bitmap =>
    new Set(readArt(name).flatMap((row, y) => row.flatMap((dot, x) => (dot === mark ? [(y + 1) * DOTS + x + 1] : []))));
  const [fill, ink] = [dots('+'), dots('#')];
  const shade = fill.size ? `<path data-layer="tone" opacity=".35" d="${trace(fill)}"/>` : '';
  return `${shade}<path d="${trace(ink)}"/>`;
}

// ---------- Modern・Cyberpunk：専用のパス ----------

function artOf<T>(art: Record<string, T>, name: string): T {
  if (!Object.hasOwn(art, name)) throw new Error(`原画がありません: ${name}`);
  return art[name]!;
}

function modern(name: string): string {
  const { line, soft } = artOf(modernArt, name);
  return `${soft ? `<path data-layer="tone" opacity=".45" d="${soft}"/>` : ''}<path d="${line}"/>`;
}

function cyberpunk(name: string): string {
  const { line, solid } = artOf(cyberpunkArt, name);
  return `${line ? `<path d="${line}"/>` : ''}${solid ? `<path fill="currentColor" stroke="none" d="${solid}"/>` : ''}`;
}

// ---------- Wa：切り絵。塗りつぶした形と、細い切れ目 ----------

const wa = (name: string) => artOf(waArt, name).map((d) => `<path d="${d}"/>`).join('');

// ---------- Showa：看板の影付き文字。太く丸い線と、右下へずれた影 ----------

/** 影を付けても枠の中央に見えるよう、原画をひと回り小さくして左上へ寄せる。 */
const SIGN = { scale: 0.93, dx: -0.8, dy: -0.8 };
const SHADOW = 1.6;

function showa(name: string): string {
  const { body = [], block = [], plate = [], line = [], detail = [], dot = [] } = artOf(showaArt, name);
  const place = (d: string, shift = 0) => move(d, { ...SIGN, dx: SIGN.dx + shift, dy: SIGN.dy + shift });
  const draw = (shapes: string[], attrs: string, shift = 0) =>
    shapes.map((d) => `<path${attrs} d="${place(d, shift)}"/>`).join('');
  const [solid, flat] = [' fill="currentColor"', ' fill="currentColor" stroke="none"'];
  // 影は外側の輪郭だけをずらし、くり抜きは元の位置で抜く。白抜きの文字に影が透けると読みにくくなる
  const under = plate.map((d) => {
    const end = d.indexOf('z') + 1;
    return `<path${flat} d="${place(d.slice(0, end), SHADOW)}${d.length > end ? place(d.slice(end)) : ''}"/>`;
  });
  return (
    `<g opacity=".3">${draw([...body, ...block], solid, SHADOW)}${under.join('')}${draw(line, '', SHADOW)}</g>` +
    draw([...body, ...line, ...detail], '') +
    draw(block, solid) +
    draw([...plate, ...dot], flat)
  );
}

/** アイコン 1 つを、指定したセットの描き方にする。 */
export function restyle(set: SetName, name: string, layers: { tone: string; line: string }): string {
  switch (set) {
    case 'modern':
      return modern(name);
    case 'organic': {
      // 矢印や × のような記号に背後の面があると、ボタンや入力欄の中で濁る。囲まれた形を持つものだけに面を付ける
      const solid = linesOf(shapesIn(layers.line)).some(({ closed }) => closed);
      return organic(name, solid ? layers.tone : '', layers.line);
    }
    case 'retro':
      return retro(name);
    case 'cyberpunk':
      return cyberpunk(name);
    case 'wa':
      return wa(name);
    case 'showa':
      return showa(name);
  }
}
