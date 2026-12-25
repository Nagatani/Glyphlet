/** 原画を組み立てる部品。どれも 24×24 の座標でパスデータを返す。 */
import { parsePath } from './geometry.ts';

const round = (value: number) => String(Math.round(value * 100) / 100 || 0).replace(/^(-?)0\./, '$1.');
const join = (values: number[]) => values.map(round).join(' ').replaceAll(' -', '-');
const rad = (deg: number) => (deg * Math.PI) / 180;

/** 点を順に結んだ、角のある面。 */
export function poly(...flat: number[]): string {
  const points = Array.from({ length: flat.length / 2 }, (_, i) => join([flat[i * 2]!, flat[i * 2 + 1]!]));
  return `M${points.join('L')}z`;
}

export const disc = (cx: number, cy: number, r: number): string =>
  `M${join([cx - r, cy])}a${join([r, r])} 0 1 0 ${join([2 * r, 0])}a${join([r, r])} 0 1 0 ${join([-2 * r, 0])}z`;

export function box(x: number, y: number, w: number, h: number, r = 0): string {
  if (r === 0) return `M${join([x, y])}h${round(w)}v${round(h)}h${round(-w)}z`;
  const arc = (dx: number, dy: number) => `a${join([r, r])} 0 0 1 ${join([dx, dy])}`;
  const [across, down] = [w - 2 * r, h - 2 * r];
  return `M${join([x + r, y])}h${round(across)}${arc(r, r)}v${round(down)}${arc(-r, r)}h${round(-across)}${arc(-r, -r)}v${round(-down)}${arc(r, -r)}z`;
}

/** 折れ線に沿った帯。太さを `from` から `to` へ変えられる。 */
export function band(flat: number[], from: number, to = from): string {
  const points = Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2]!, flat[i * 2 + 1]!] as const);
  const direction = (i: number) => {
    const [a, b] = [points[i]!, points[i + 1]!];
    const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / size, (b[1] - a[1]) / size] as const;
  };
  const sides = points.map(([x, y], i) => {
    const before = direction(Math.max(0, i - 1));
    const after = direction(Math.min(points.length - 2, i));
    const [nx, ny] = [-(before[1] + after[1]), before[0] + after[0]];
    const half = (from + ((to - from) * i) / (points.length - 1)) / 2;
    // 折れ目では、両側の辺に垂直な幅が同じになるまで伸ばす
    const reach = half / ((nx * -after[1] + ny * after[0]) || 1);
    return { left: [x + nx * reach, y + ny * reach], right: [x - nx * reach, y - ny * reach] };
  });
  return poly(...sides.flatMap(({ left }) => left), ...sides.toReversed().flatMap(({ right }) => right));
}

/** 真上を 0 度として時計回りに測った、扇形（`inner` が 0 のとき）か円弧の帯。 */
export function fan(cx: number, cy: number, inner: number, outer: number, start: number, end: number): string {
  const at = (r: number, deg: number) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
  const large = end - start > 180 ? 1 : 0;
  const edge = `A${join([outer, outer])} 0 ${large} 1 ${join(at(outer, end))}`;
  if (inner === 0) return `M${join([cx, cy])}L${join(at(outer, start))}${edge}z`;
  return `M${join(at(outer, start))}${edge}L${join(at(inner, end))}A${join([inner, inner])} 0 ${large} 0 ${join(at(inner, start))}z`;
}

/** 円を直線で切った片側。中心から `deg` の向きに `offset` 離れた線より外側を残す。 */
export function segment(cx: number, cy: number, r: number, offset: number, deg: number): string {
  const spread = (Math.acos(offset / r) * 180) / Math.PI;
  const at = (angle: number) => [cx + r * Math.sin(rad(angle)), cy - r * Math.cos(rad(angle))];
  return `M${join(at(deg - spread))}A${join([r, r])} 0 ${spread > 90 ? 1 : 0} 1 ${join(at(deg + spread))}z`;
}

export interface Move {
  /** 時計回りの角度 */
  deg?: number;
  scale?: number;
  /** 左右を反転する */
  flip?: boolean;
  dx?: number;
  dy?: number;
}

/** 中心（12, 12）を基準に、反転・拡大・回転してからずらす。座標そのものを書き換えるので `transform` は残らない。 */
export function move(d: string, { deg = 0, scale = 1, flip = false, dx = 0, dy = 0 }: Move): string {
  const [cos, sin] = [Math.cos(rad(deg)) * scale, Math.sin(rad(deg)) * scale];
  const turn = (x: number, y: number) => [(flip ? -x : x) * cos - y * sin, (flip ? -x : x) * sin + y * cos] as const;
  let [x, y] = [0, 0];
  let start = [0, 0];
  return parsePath(d)
    .map(({ code, relative, args }) => {
      if (code === 'Z') {
        [x, y] = start as [number, number];
        return 'z';
      }
      const [ox, oy] = relative ? [x, y] : [0, 0];
      const place = (px: number, py: number) => {
        const [tx, ty] = turn(px + ox - 12, py + oy - 12);
        return [tx + 12 + dx, ty + 12 + dy];
      };
      if (code === 'H' || code === 'V') {
        const [px, py] = code === 'H' ? [args[0]! + ox, y] : [x, args[0]! + oy];
        [x, y] = [px, py];
        const [tx, ty] = turn(px - 12, py - 12);
        return `L${join([tx + 12 + dx, ty + 12 + dy])}`;
      }
      const end = args.slice(-2) as [number, number];
      let text: string;
      if (code === 'A') {
        const [rx, ry, tilt, large, sweep] = args as [number, number, number, number, number];
        text = `A${join([rx * scale, ry * scale])} ${round((flip ? -tilt : tilt) + deg)} ${large} ${flip ? 1 - sweep : sweep} ${join(place(...end))}`;
      } else {
        text = code + join(Array.from({ length: args.length / 2 }, (_, i) => place(args[i * 2]!, args[i * 2 + 1]!)).flat());
      }
      [x, y] = [end[0] + ox, end[1] + oy];
      if (code === 'M') start = [x, y];
      return text;
    })
    .join('');
}

/** 左右対称の、もう片方。 */
export const mirror = (d: string): string => move(d, { flip: true });

/** 中心のまわりに等間隔で並べる。 */
export const around = (d: string, count: number): string[] =>
  Array.from({ length: count }, (_, i) => move(d, { deg: (360 / count) * i }));
