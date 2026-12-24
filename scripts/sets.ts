/**
 * マスター SVG の線画から、Plucklet の 4 つの音色をかたどったアイコンセットを作る。
 * 手で描き分けず形を計算で変えるので、どのセットも同じ 108 種がそろう。
 */
import { flattenShape, type Detail, type Point, type Shape } from './geometry.ts';
import { shapesIn } from './source.ts';

export const SET_NAMES = ['modern', 'organic', 'retro', 'cyberpunk'] as const;
export type SetName = (typeof SET_NAMES)[number];

interface Line {
  points: Point[];
  closed: boolean;
}

const round = (value: number) => String(Math.round(value * 100) / 100 || 0).replace(/^(-?)0\./, '$1.');
const pair = (x: number, y: number) => `${round(x)} ${round(y)}`.replace(' -', '-');
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lengthOf = (points: Point[]) => points.reduce((sum, point, i) => (i ? sum + distance(points[i - 1]!, point) : 0), 0);

function linesOf(shapes: Shape[], detail?: Detail): Line[] {
  return shapes.flatMap((shape) =>
    flattenShape(shape, detail).map((points) => ({
      points,
      closed: points.length > 3 && distance(points[0]!, points.at(-1)!) < 0.2,
    })),
  );
}

// ---------- Modern：ガラス板。細い線と、右下へずらした半透明の面 ----------

function modern(tone: string, line: string): string {
  const panel = tone
    .replace('data-layer="tone"', 'data-layer="tone" transform="translate(1.25 1.25)"')
    .replace('opacity="0.2"', 'opacity=".25"');
  return tone ? `${panel}<g transform="translate(-.75 -.75)">${line}</g>` : line;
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

// ---------- Retro：15×15 のドット絵 ----------

const DOTS = 15;
const DOT = 1.5;
const toDot = (value: number) => ((value - 3) / 18) * (DOTS - 1);
type Bitmap = Set<number>;

function plot(lines: Line[], bold: boolean): Bitmap {
  const bitmap: Bitmap = new Set();
  for (const { points } of lines) {
    const total = lengthOf(points);
    const path: Array<[number, number]> = [];
    for (let at = 0; at <= total + 0.001; at += 0.1) {
      const [x, y] = pointAt(points, Math.min(at, total)).map((v) => Math.round(toDot(v) + 1e-6)) as [number, number];
      const last = path.at(-1);
      if (last?.[0] === x && last[1] === y) continue;
      if (bold && last && last[0] !== x && last[1] !== y) path.push([x, last[1]]);
      path.push([x, y]);
      // 斜めの線が L 字に太らないよう、角の余分な 1 点を抜く。記号だけのアイコンは、逆に残して細く見えるのを防ぐ
      const [a, , c] = path.slice(-3);
      if (!bold && path.length > 2 && Math.abs(a![0] - c![0]) === 1 && Math.abs(a![1] - c![1]) === 1) path.splice(-2, 1);
    }
    for (const [x, y] of path) if (x >= 0 && y >= 0 && x < DOTS && y < DOTS) bitmap.add(y * DOTS + x);
  }
  return bitmap;
}

function inside(lines: Line[], x: number, y: number): boolean {
  let winding = false;
  for (const { points } of lines) {
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [a, b] = [points[i]!, points[j]!];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) winding = !winding;
    }
  }
  return winding;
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
  const margin = (24 - DOTS * DOT) / 2;
  for (const [start] of edges) {
    while (edges.get(start)?.length) {
      let [x, y] = start.split(',').map(Number) as [number, number];
      d += `M${pair(x * DOT + margin, y * DOT + margin)}`;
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

function retro(tone: string, line: string): string {
  const dots = plot(linesOf(shapesIn(line)), !tone);
  const area = linesOf(shapesIn(tone));
  const fill: Bitmap = new Set();
  const heights = area.flatMap(({ points }) => points.map(([, y]) => y));
  const middle = toDot((Math.min(...heights) + Math.max(...heights)) / 2);
  for (let y = 0; y < DOTS; y++) {
    for (let x = 0; x < DOTS; x++) {
      // 下半分だけを網点にして、8 ビット機の陰影に見せる
      if (y < middle || (x + y) % 2 || dots.has(y * DOTS + x)) continue;
      if (inside(area, (x / (DOTS - 1)) * 18 + 3 + 0.01, (y / (DOTS - 1)) * 18 + 3 + 0.01)) fill.add(y * DOTS + x);
    }
  }
  const shade = fill.size ? `<path data-layer="tone" opacity=".4" d="${trace(fill)}"/>` : '';
  return `${shade}<path d="${trace(dots)}"/>`;
}

// ---------- Cyberpunk：面取りした直線と、横にずれた残像 ----------

const ANGULAR: Detail = {
  arc: (radius, sweep) => Math.max(1, Math.round(sweep / (radius <= 3 ? Math.PI / 2 : Math.PI / 4) - 0.1)),
  curve: 2,
};

/** 円は、辺が水平・垂直になる八角形にする。 */
function angular(shape: Shape): Line[] {
  if (shape.tag !== 'circle') return linesOf([shape], ANGULAR);
  const [cx, cy, r] = [shape.attrs.cx, shape.attrs.cy, shape.attrs.r].map(Number) as [number, number, number];
  const cut = r * 0.5;
  const corners: Point[] = [
    [cx - r + cut, cy - r], [cx + r - cut, cy - r], [cx + r, cy - r + cut], [cx + r, cy + r - cut],
    [cx + r - cut, cy + r], [cx - r + cut, cy + r], [cx - r, cy + r - cut], [cx - r, cy - r + cut],
  ];
  return [{ points: [...corners, corners[0]!], closed: true }];
}

const polyline = ({ points, closed }: Line): string => {
  const body = closed ? points.slice(0, -1) : points;
  let [x, y] = body[0]!.map((value) => Math.round(value * 100) / 100) as [number, number];
  let d = `M${pair(x, y)}`;
  for (const point of body.slice(1)) {
    const [nx, ny] = point.map((value) => Math.round(value * 100) / 100) as [number, number];
    if (nx === x && ny === y) continue;
    d += ny === y ? `h${round(nx - x)}` : nx === x ? `v${round(ny - y)}` : `l${pair(nx - x, ny - y)}`;
    [x, y] = [nx, ny];
  }
  return closed ? `${d}z` : d;
};

/** 線のうち、高さが top〜bottom の部分だけを取り出す。 */
function slice(lines: Line[], top: number, bottom: number): Line[] {
  const result: Line[] = [];
  for (const { points } of lines) {
    let current: Point[] = [];
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1]!, points[i]!];
      const dy = b[1] - a[1];
      const inBand = a[1] > top && a[1] < bottom;
      const [t0, t1] = dy === 0 ? (inBand ? [0, 1] : [1, 0]) : [(top - a[1]) / dy, (bottom - a[1]) / dy].sort((m, n) => m - n) as [number, number];
      const [from, to] = [Math.max(0, t0!), Math.min(1, t1!)];
      if (from >= to) continue;
      const at = (t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + dy * t];
      if (current.length === 0 || from > 0) {
        if (current.length > 1) result.push({ points: current, closed: false });
        current = [at(from)];
      }
      current.push(at(to));
      if (to < 1) {
        result.push({ points: current, closed: false });
        current = [];
      }
    }
    if (current.length > 1) result.push({ points: current, closed: false });
  }
  return result;
}

const shift = (lines: Line[], dx: number): Line[] =>
  lines.map(({ points, closed }) => ({ closed, points: points.map(([x, y]) => [x + dx, y] as const) }));

function cyberpunk(line: string): string {
  const lines = shapesIn(line)
    .flatMap(angular)
    .map((item) =>
      // 点は小さな横棒にする。端が平らな線では、長さがないと見えない
      lengthOf(item.points) < 0.5
        ? { closed: false, points: [[item.points[0]![0] - 1, item.points[0]![1]], [item.points[0]![0] + 1, item.points[0]![1]]] as Point[] }
        : item,
    );
  const ghost = [...shift(slice(lines, 6.5, 10), -1.8), ...shift(slice(lines, 14, 17.5), 1.8)];
  const shade = ghost.length ? `<path data-layer="tone" opacity=".45" d="${ghost.map(polyline).join('')}"/>` : '';
  return `${shade}<path d="${lines.map(polyline).join('')}"/>`;
}

/** アイコン 1 つを、指定したセットの描き方にする。 */
export function restyle(set: SetName, name: string, layers: { tone: string; line: string }): string {
  // 矢印や × のような記号に背後の面があると、ボタンや入力欄の中で濁る。囲まれた形を持つものだけに面を付ける
  const solid = linesOf(shapesIn(layers.line)).some(({ closed }) => closed);
  const tone = solid ? layers.tone : '';
  switch (set) {
    case 'modern':
      return modern(tone, layers.line);
    case 'organic':
      return organic(name, tone, layers.line);
    case 'retro':
      return retro(tone, layers.line);
    case 'cyberpunk':
      return cyberpunk(layers.line);
  }
}
