/** SVG 図形を折れ線に近似し、外接矩形と線の長さを求める。テストと計測レポートで使う。 */

export type Point = readonly [x: number, y: number];
export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
export interface Shape {
  tag: string;
  attrs: Record<string, string>;
}

const STEPS = 32;

/** 曲線を何本の線分に分けるか。角ばった形を作るときに粗くする。 */
export interface Detail {
  arc(radius: number, sweep: number): number;
  curve: number;
}
const FINE: Detail = { arc: () => STEPS, curve: STEPS };
const ARG_COUNT: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
const NUMBER = /^[\s,]*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)/i;
const FLAG = /^[\s,]*([01])/;

interface Command {
  code: string;
  relative: boolean;
  args: number[];
}

/** パスデータを解析する。構文が不正なら例外を投げる。 */
export function parsePath(d: string): Command[] {
  const commands: Command[] = [];
  let rest = d.trim();
  if (!/^[Mm]/.test(rest)) throw new Error(`パスは M で始める必要があります: ${d}`);

  while (rest) {
    const letter = rest[0]!;
    let code = letter.toUpperCase();
    const count = ARG_COUNT[code];
    if (count === undefined) throw new Error(`未対応のコマンド "${letter}": ${d}`);
    rest = rest.slice(1);
    let first = true;
    // 同じコマンドの省略記法（引数の繰り返し）に対応する
    while (first || (count > 0 && NUMBER.test(rest))) {
      const args: number[] = [];
      for (let i = 0; i < count; i++) {
        const match = (code === 'A' && (i === 3 || i === 4) ? FLAG : NUMBER).exec(rest);
        if (!match) throw new Error(`"${letter}" の引数が不足しています: ${d}`);
        args.push(Number(match[1]));
        rest = rest.slice(match[0].length);
      }
      commands.push({ code, relative: letter !== letter.toUpperCase(), args });
      if (code === 'M') code = 'L';
      first = false;
    }
    rest = rest.replace(/^[\s,]+/, '');
  }
  return commands;
}

function sampleArc(from: Point, args: number[], to: Point, detail: Detail): Point[] {
  let rx = Math.abs(args[0]!);
  let ry = Math.abs(args[1]!);
  if (rx === 0 || ry === 0) return [to];
  if (from[0] === to[0] && from[1] === to[1]) return [];
  const phi = (args[2]! * Math.PI) / 180;
  const [cos, sin] = [Math.cos(phi), Math.sin(phi)];
  const dx = (from[0] - to[0]) / 2;
  const dy = (from[1] - to[1]) / 2;
  const x1 = cos * dx + sin * dy;
  const y1 = -sin * dx + cos * dy;
  const lambda = (x1 / rx) ** 2 + (y1 / ry) ** 2;
  if (lambda > 1) {
    rx *= Math.sqrt(lambda);
    ry *= Math.sqrt(lambda);
  }
  const denominator = (rx * y1) ** 2 + (ry * x1) ** 2;
  const root = Math.sqrt(Math.max(0, ((rx * ry) ** 2 - denominator) / denominator));
  const k = args[3] === args[4] ? -root : root;
  const cx1 = (k * rx * y1) / ry;
  const cy1 = (-k * ry * x1) / rx;
  const cx = cos * cx1 - sin * cy1 + (from[0] + to[0]) / 2;
  const cy = sin * cx1 + cos * cy1 + (from[1] + to[1]) / 2;
  const start = Math.atan2((y1 - cy1) / ry, (x1 - cx1) / rx);
  let sweep = Math.atan2((-y1 - cy1) / ry, (-x1 - cx1) / rx) - start;
  if (args[4] === 1 && sweep < 0) sweep += 2 * Math.PI;
  if (args[4] === 0 && sweep > 0) sweep -= 2 * Math.PI;
  const steps = detail.arc(Math.max(rx, ry), Math.abs(sweep));
  return Array.from({ length: steps }, (_, i) => {
    const t = start + (sweep * (i + 1)) / steps;
    const [px, py] = [rx * Math.cos(t), ry * Math.sin(t)];
    return [cos * px - sin * py + cx, sin * px + cos * py + cy] as const;
  });
}

function flattenPath(d: string, detail: Detail): Point[][] {
  const lines: Point[][] = [];
  let line: Point[] = [];
  let current: Point = [0, 0];
  let start: Point = [0, 0];
  let lastControl: Point | undefined;

  for (const { code, relative, args } of parsePath(d)) {
    const [ox, oy] = relative ? current : [0, 0];
    const point = (i: number): Point => [args[i]! + ox, args[i + 1]! + oy];
    let control: Point | undefined;

    if (code === 'M') {
      current = start = point(0);
      line = [current];
      lines.push(line);
      lastControl = undefined;
      continue;
    }
    if (code === 'Z') {
      line.push(start);
      current = start;
      line = [current];
      lines.push(line);
      lastControl = undefined;
      continue;
    }

    let next: Point;
    if (code === 'H') next = [args[0]! + ox, current[1]];
    else if (code === 'V') next = [current[0], args[0]! + oy];
    else next = point(args.length - 2);

    if (code === 'C' || code === 'S') {
      const c1: Point =
        code === 'C'
          ? point(0)
          : lastControl
            ? [2 * current[0] - lastControl[0], 2 * current[1] - lastControl[1]]
            : current;
      const c2 = point(args.length - 4);
      const from = current;
      for (let i = 1; i <= detail.curve; i++) {
        const t = i / detail.curve;
        const u = 1 - t;
        const at = (axis: 0 | 1) =>
          u ** 3 * from[axis] +
          3 * u * u * t * c1[axis] +
          3 * u * t * t * c2[axis] +
          t ** 3 * next[axis];
        line.push([at(0), at(1)]);
      }
      control = c2;
    } else if (code === 'Q') {
      const [from, bend] = [current, point(0)];
      for (let i = 1; i <= detail.curve; i++) {
        const t = i / detail.curve;
        const at = (axis: 0 | 1) => (1 - t) ** 2 * from[axis] + 2 * (1 - t) * t * bend[axis] + t * t * next[axis];
        line.push([at(0), at(1)]);
      }
    } else if (code === 'A') {
      line.push(...sampleArc(current, args, next, detail));
    } else {
      line.push(next);
    }
    current = next;
    lastControl = control;
  }
  return lines.filter((points) => points.length > 1);
}

function ellipse(cx: number, cy: number, rx: number, ry: number): Point[] {
  return Array.from({ length: STEPS * 2 + 1 }, (_, i) => {
    const t = (i / (STEPS * 2)) * 2 * Math.PI;
    return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)] as const;
  });
}

function numberAttr(shape: Shape, name: string, fallback?: number): number {
  const value = shape.attrs[name] === undefined ? fallback : Number(shape.attrs[name]);
  if (value === undefined || !Number.isFinite(value)) {
    throw new Error(`<${shape.tag}> の ${name} が不正です`);
  }
  return value;
}

export function flattenShape(shape: Shape, detail = FINE): Point[][] {
  const n = (name: string, fallback?: number) => numberAttr(shape, name, fallback);
  switch (shape.tag) {
    case 'path':
      return flattenPath(shape.attrs.d ?? '', detail);
    case 'circle':
      return [ellipse(n('cx'), n('cy'), n('r'), n('r'))];
    case 'ellipse':
      return [ellipse(n('cx'), n('cy'), n('rx'), n('ry'))];
    case 'rect': {
      const [x, y, w, h] = [n('x'), n('y'), n('width'), n('height')];
      const r = Math.min(n('rx', 0), w / 2, h / 2);
      return flattenPath(
        `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}` +
          `h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`,
        detail,
      );
    }
    default:
      throw new Error(`未対応の要素 <${shape.tag}>`);
  }
}

export function boundsOf(shapes: Shape[]): Bounds {
  const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const [x, y] of shapes.flatMap((shape) => flattenShape(shape)).flat()) {
    bounds.minX = Math.min(bounds.minX, x);
    bounds.minY = Math.min(bounds.minY, y);
    bounds.maxX = Math.max(bounds.maxX, x);
    bounds.maxY = Math.max(bounds.maxY, y);
  }
  return bounds;
}

export function strokeLength(shapes: Shape[]): number {
  let total = 0;
  for (const line of shapes.flatMap((shape) => flattenShape(shape))) {
    for (let i = 1; i < line.length; i++) {
      total += Math.hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1]);
    }
  }
  return total;
}
