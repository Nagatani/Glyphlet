import { around, box, disc, fan, mirror, move, poly } from '../../../scripts/shapes.ts';

/**
 * Showa セットの原画（24×24、3〜21 の範囲に描く）。ホーロー看板の影付き文字のように、
 * 太く丸い線に、右下へずらした影を付ける。影は `scripts/sets.ts` が自動で足す。
 */
export interface ShowaArt {
  /** 縁取りだけの面。影は中まで塗る */
  body?: string[];
  /** 塗りつぶした面。角は線の丸みで丸くなる */
  block?: string[];
  /** 線を付けない塗りの面。2 つ目以降の輪郭は、くり抜かれる */
  plate?: string[];
  /** 線。影も線になる */
  line?: string[];
  /** 影を付けない細部の線 */
  detail?: string[];
  /** 影を付けない細部の塗り */
  dot?: string[];
}

const arrow = poly(4, 9.8, 12, 9.8, 12, 5, 20, 12, 12, 19, 12, 14.2, 4, 14.2);
const chevron = 'M5 8.8l7 7 7-7';
const back = ['M8.5 8.2H14a5.7 5.7 0 0 1 0 11.4H7'];
const backHead = [poly(4, 8.2, 9.5, 4, 9.5, 12.4)];
const sheet = 'M6.5 3H14l5.5 5.5V19a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z';
const fold = poly(14, 4, 14, 8.5, 18.5, 8.5);
const tray = 'M3.5 16v2.5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V16';
const roundel = disc(12, 12, 9.8);
const cloud = 'M7 19.5a4.3 4.3 0 0 1-.6-8.5 6 6 0 0 1 11.5-.8 4.7 4.7 0 0 1-.6 9.3z';
const bell = 'M12 3.5a6 6 0 0 1 6 6c0 4 .9 5.5 2.5 7h-17c1.6-1.5 2.5-3 2.5-7a6 6 0 0 1 6-6z';
const eye = 'M2.8 12C5 8 8.2 5.8 12 5.8S19 8 21.2 12C19 16 15.8 18.2 12 18.2S5 16 2.8 12z';
const star = poly(...Array.from({ length: 10 }, (_, i) => {
  const [r, a] = [i % 2 ? 4.6 : 9.4, (i * Math.PI) / 5];
  return [12 + r * Math.sin(a), 12.7 - r * Math.cos(a)];
}).flat());
const lockBody = box(4.5, 10.5, 15, 10.5, 2.5);
const rise = 'M3.5 16.5l5.5-5.5 3.5 3.5 4.5-4.5';
const riseHead = poly(20.5, 6, 20.5, 12, 14.5, 6);
const swirl = ['M5 10.5a7.3 7.3 0 0 1 12.5-3'];
const swirlHead = poly(20, 4.5, 20, 10.5, 14.3, 9.7);
const brace = 'M9 3.5c-2.5 0-3.3 1-3.3 3v2.7C5.7 11 5 12 3.5 12 5 12 5.7 13 5.7 14.8v2.7c0 2 .8 3 3.3 3';

const plusAt = (x: number, y: number, r = 2.8) => `M${x} ${y - r}v${2 * r}M${x - r} ${y}h${2 * r}`;
const minusAt = (x: number, y: number, r = 2.8) => `M${x - r} ${y}h${2 * r}`;
const checkAt = (x: number, y: number) => `M${x - 3} ${y + 0.2}l2.2 2.3 3.8-4.6`;
const crossAt = (x: number, y: number, r = 2.3) => `M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`;
const pair = (d: string, dx: number, dy = 0) => [move(d, { dx: -dx, dy: -dy }), move(d, { dx, dy })];
const angle = poly(6, 5, 10, 5, 16.5, 12, 10, 19, 6, 19, 12.5, 12);
const corner = { line: ['M9 9h10v10.5'], block: [poly(3.5, 9, 9.5, 4, 9.5, 14)] };
const calendarOf = (mark: string): ShowaArt => ({ body: [box(3.5, 5, 17, 16, 2)], block: [box(3.5, 5, 17, 3)], line: ['M8 3v2M16 3v2'], detail: [mark] });
const sheetOf = (mark: string): ShowaArt => ({ body: [sheet], block: [fold], detail: [mark] });
const folderOf = (mark: string): ShowaArt => ({
  body: ['M3 6.5a2 2 0 0 1 2-2h4.5l2.5 3h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  block: ['M3 7V6.5a2 2 0 0 1 2-2h4.5l2 2.5z'],
  detail: [mark],
});
const personWith = (mark: string): ShowaArt => ({ plate: [disc(9, 7.7, 4.7)], body: ['M3 20.5c.2-4.2 2.2-6.3 6-6.3s5.8 2.1 6 6.3z'], line: [mark] });
const shield = 'M12 3c2.5 1.5 5 2.2 7.7 2.4v6.3c0 4.5-2.9 7.5-7.7 9.3-4.8-1.8-7.7-4.8-7.7-9.3V5.4C7 5.2 9.5 4.5 12 3z';
const talk = 'M6 4h12a3 3 0 0 1 3 3v6.5a3 3 0 0 1-3 3h-5.5L7.5 21v-4.5H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z';
const board = box(4.5, 4.5, 15, 16.5, 2);
const clasp = box(9, 3, 6, 3.3, 0.8);
const cell: ShowaArt = { body: [box(3, 7, 15, 10, 2)], line: ['M21 10.7v2.6'] };
const lens = { body: [disc(10.5, 10.5, 7.2)], block: [move(box(11.3, 19.5, 1.4, 4.2), { deg: 315 })] };
const wedge = poly(4.5, 5, 14.5, 12, 4.5, 19);
const speaker = poly(4, 9.5, 7.5, 9.5, 12, 5, 12, 19, 7.5, 14.5, 4, 14.5);
const sky = 'M7 15a3.9 3.9 0 0 1-.3-7.8 5.8 5.8 0 0 1 11-.4 4.2 4.2 0 0 1-.4 8.2z';
const face = `${roundel}${disc(8.4, 9.7, 1.5)}${disc(15.6, 9.7, 1.5)}`;
const thumb: ShowaArt = { body: ['M8 11l3.3-7.5c1.7 0 2.7 1 2.4 2.7L13 9.5h5.3c1.5 0 2.4 1.2 2.1 2.6l-1.3 6.2a2.2 2.2 0 0 1-2.2 1.7H8z'], block: [box(3.5, 11, 2, 9, 0.5)] };
const wheels = (x: number, y: number) => [disc(12 - x, y, 1.5), disc(12 + x, y, 1.5)];
const turned = ({ body, block, line }: ShowaArt, how: Parameters<typeof move>[1]): ShowaArt => ({
  body: body?.map((d) => move(d, how)),
  block: block?.map((d) => move(d, how)),
  line: line?.map((d) => move(d, how)),
});

export const showaArt: Record<string, ShowaArt> = {
  'alert-triangle': {
    plate: [`M12 2.2c.9 0 1.7.5 2.2 1.3l7.5 13.9c1 1.8-.2 3.9-2.3 3.9H4.6c-2.1 0-3.3-2.1-2.3-3.9L9.8 3.5c.5-.8 1.3-1.3 2.2-1.3z${box(10.7, 7.7, 2.6, 6.6, 1.3)}${disc(12, 17.2, 1.5)}`],
  },
  'arrow-down': { block: [move(arrow, { deg: 90 })] },
  'arrow-left': { block: [move(arrow, { deg: 180 })] },
  'arrow-right': { block: [arrow] },
  'arrow-up': { block: [move(arrow, { deg: 270 })] },
  'arrow-up-right': { block: [move(arrow, { deg: 315 })] },
  'at-sign': { line: [disc(12, 12, 3.7), 'M15.7 8v5.2c0 3.2 5.3 3 5.3-1.2a9 9 0 1 0-3.7 7.3'] },
  // 買い物かご
  bag: { body: ['M3 10h18l-1.8 9a2 2 0 0 1-2 1.7H6.8a2 2 0 0 1-2-1.7z'], line: ['M6.5 10C7 1.5 17 1.5 17.5 10'], detail: ['M9.3 13.5v3.5M14.7 13.5v3.5'] },
  'bar-chart': { block: [box(4, 14, 2.5, 6), box(10.7, 9, 2.5, 11), box(17.5, 4, 2.5, 16)] },
  // 卓上ベル
  bell: { body: [bell], block: [box(3.5, 16.5, 17, 0.5)], line: ['M10 20.7h4', 'M12 3.5V3'] },
  'bell-off': { line: ['M8 5a6 6 0 0 1 10 4.5c0 2.5.4 4 1 5.2', 'M6 9.5c0 4-.9 5.5-2.5 7H16', 'M10 20.7h4', 'M4 4l16 16'] },
  braces: { line: [brace, mirror(brace)] },
  briefcase: { body: [box(3, 7.5, 18, 12.5, 2.5)], line: ['M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7'], detail: ['M3.5 13h17'], dot: [box(9.8, 11, 4.4, 4.6, 1)] },
  // てんとう虫
  bug: { body: [disc(12, 13.5, 7)], block: ['M8.5 7.5a3.5 3.5 0 0 1 7 0z'], line: ['M9.5 4L8 2.8M14.5 4L16 2.8M4.8 11L3 10M19.2 11l1.8-1M5 16.5L3 17.7M19 16.5l2 1.2'], detail: ['M12 8.5v11'], dot: [disc(8.7, 12, 1.5), disc(15.3, 12, 1.5), disc(9.3, 16.3, 1.3), disc(14.7, 16.3, 1.3)] },
  // 団地
  building: { body: [box(4.5, 3.5, 15, 17.5, 1.5)], dot: [[7.3, 6.7], [10.9, 6.7], [14.5, 6.7], [7.3, 10.7], [10.9, 10.7], [14.5, 10.7]].map(([x, y]) => box(x!, y!, 2.2, 2.4, 0.4)), detail: ['M10 20.5v-4.5h4v4.5'] },
  // 日めくり
  calendar: { body: [box(3.5, 5, 17, 16, 2)], block: [box(3.5, 5, 17, 3.5)], line: ['M8 3v2M16 3v2'], dot: [disc(12, 14.7, 3)] },
  camera: { body: [box(2.8, 7, 18.4, 13, 2.5)], block: ['M9 6.8l1-2.6h4l1 2.6z'], detail: [disc(12, 13.5, 3.6)], dot: [disc(17.7, 10.2, 1.1), disc(12, 13.5, 1.2)] },
  cart: { body: ['M6 7.5h15l-1.8 7.5H7.5z'], line: ['M2.8 4h2.4L7.5 15'], block: [disc(9, 19.5, 0.9), disc(17.5, 19.5, 0.9)] },
  check: { line: ['M4 13l5.2 5.5L20 6'], block: [poly(4, 12, 9.2, 17, 20, 5, 9.2, 19.5)] },
  'check-circle': { plate: [`${roundel}${poly(6, 12.5, 8, 10.5, 10.7, 13.2, 16.2, 7.2, 18.2, 9.1, 10.8, 17.2)}`] },
  'chevron-down': { line: [chevron], block: [poly(5, 8, 12, 15, 19, 8, 12, 16.5)] },
  'chevron-left': { line: [move(chevron, { deg: 90 })], block: [move(poly(5, 8, 12, 15, 19, 8, 12, 16.5), { deg: 90 })] },
  'chevron-right': { line: [move(chevron, { deg: 270 })], block: [move(poly(5, 8, 12, 15, 19, 8, 12, 16.5), { deg: 270 })] },
  'chevron-up': { line: [move(chevron, { deg: 180 })], block: [move(poly(5, 8, 12, 15, 19, 8, 12, 16.5), { deg: 180 })] },
  'chevrons-up-down': { block: [poly(12, 4, 16.5, 9, 7.5, 9), poly(12, 20, 16.5, 15, 7.5, 15)] },
  // 目覚まし時計
  clock: { body: [disc(12, 13, 7.5)], block: ['M3.3 7.5a3 3 0 0 1 4-4z', 'M20.7 7.5a3 3 0 0 0-4-4z'], line: ['M6.7 18.5L5 20.7M17.3 18.5l1.7 2.2'], detail: ['M12 9v4.3l2.7 1.7'] },
  cloud: { body: [cloud] },
  code: { line: ['M7 6.5L2.8 12 7 17.5', 'M17 6.5l4.2 5.5L17 17.5', 'M13.7 4.5l-3.4 15'] },
  compass: { body: [disc(12, 12, 9)], dot: [poly(16.8, 7.2, 13.7, 13.7, 7.2, 16.8, 10.3, 10.3) + disc(12, 12, 1.1)] },
  copy: { body: [box(9, 9, 12, 12, 2.5)], line: ['M15 5.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h.5'] },
  'corner-down-left': { line: ['M20 4.5v7a3 3 0 0 1-3 3h-7'], block: [poly(3.5, 14.5, 9.5, 9.5, 9.5, 19.5)] },
  cpu: { body: [box(6, 6, 12, 12, 2)], line: around('M9.3 6V3.2M14.7 6V3.2', 4), dot: [box(9.5, 9.5, 5, 5, 1)] },
  'credit-card': { body: [box(3, 5, 18, 14, 2.5)], block: [box(3, 8.8, 18, 1.7)], detail: ['M6.8 15.2h3.7'] },
  database: { body: ['M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6z'], block: ['M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3z'], detail: ['M4 12.3c0 1.7 3.6 3 8 3s8-1.3 8-3'] },
  download: { block: [poly(10.5, 3.5, 13.5, 3.5, 13.5, 9, 17.5, 9, 12, 15, 6.5, 9, 10.5, 9)], line: [tray] },
  'external-link': { line: ['M10 5H5.5a2 2 0 0 0-2 2v11.5a2 2 0 0 0 2 2H17a2 2 0 0 0 2-2V14', 'M11 13l5.5-5.5'], block: [poly(20.5, 3.5, 20.5, 10, 14, 3.5)] },
  eye: { body: [eye], dot: [`${disc(12, 12, 3.9)}${disc(13.3, 10.7, 1.2)}`] },
  'eye-off': { line: ['M9 6.3a9.5 9.5 0 0 1 3-.5c3.8 0 7 2.2 9.2 6.2a14 14 0 0 1-2 2.7', 'M5.5 8.5A14 14 0 0 0 2.8 12c2.2 4 5.4 6.2 9.2 6.2a9.5 9.5 0 0 0 3.5-.7', 'M4 4l16 16'], dot: ['M9 10.3l4.7 4.7A3.5 3.5 0 0 1 9 10.3z'] },
  file: { body: [sheet], block: [fold] },
  'file-text': { body: [sheet], block: [fold], detail: ['M8.3 13h7.4M8.3 17h4.7'] },
  filter: { body: ['M3.5 4h17l-6.5 8v5.5L10 20.5V12z'], block: [poly(3.5, 4, 20.5, 4, 18.5, 6.5, 5.5, 6.5)] },
  folder: { body: ['M3 6.5a2 2 0 0 1 2-2h4.5l2.5 3h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'], block: ['M3 7.5V6.5a2 2 0 0 1 2-2h4.5l2.5 3 0 1H3z'] },
  'folder-open': { line: ['M3 17V6.5a2 2 0 0 1 2-2h4l2.5 3H17a2 2 0 0 1 2 2V11'], body: ['M7 11h14l-2.7 7.6a2 2 0 0 1-1.9 1.4H4z'] },
  gift: { body: [box(4.5, 12, 15, 9, 1)], block: [box(3, 8, 18, 3)], line: ['M12 8C8.5 8 6.5 7 6.5 5.2c0-2.7 4.5-2.7 5.5 2.8 1-5.5 5.5-5.5 5.5-2.8C17.5 7 15.5 8 12 8z'], detail: ['M12 12v8.5'] },
  'git-branch': { body: [disc(17.5, 6.5, 2.7)], plate: [disc(6.5, 5.5, 3.4), disc(6.5, 18.5, 3.4)], line: ['M6.5 8v8', 'M17.5 9.2c0 4-4 4.3-7 4.8-2.5.4-4 1.2-4 3'] },
  // 台座付きの地球儀
  globe: { body: [disc(12, 9.8, 6.5)], block: ['M8.5 21h7'], line: ['M17.5 3a9 9 0 0 1-10.8 14.2', 'M12 18.5V21'], detail: ['M12 3.5c-3.3 3.5-3.3 9 0 12.5', 'M5.7 9.8h12.5'] },
  // 豆タイル
  grid: { body: [box(3.5, 3.5, 6.5, 6.5, 1.5), box(14, 14, 6.5, 6.5, 1.5)], block: [box(14, 3.5, 6.5, 6.5, 1.5), box(3.5, 14, 6.5, 6.5, 1.5)] },
  heart: { plate: [`M12 21.7C5.7 17.2 1.9 13.5 1.9 9A5.8 5.8 0 0 1 12 5.2 5.8 5.8 0 0 1 22.1 9c0 4.5-3.8 8.2-10.1 12.7z${fan(7.7, 9, 1.4, 3.2, -95, 5)}`] },
  'help-circle': { plate: [`${roundel}M8 9.7C8 7.3 9.6 5.7 12.1 5.7s4.1 1.5 4.1 3.7c0 1.6-.9 2.5-1.8 3.2-.7.6-1 .9-1 1.7h-2.7c0-1.9.7-2.7 1.7-3.5.6-.5 1-.8 1-1.4 0-.7-.5-1.2-1.3-1.2-.9 0-1.4.5-1.4 1.5z${disc(12, 17, 1.5)}`] },
  // 煙突のある家
  home: { body: ['M5.5 11.5L12 5.5l6.5 6V20a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z'], line: ['M2.8 12L12 3.7l9.2 8.3', 'M17.5 7.5V4'], block: [box(10.5, 15.5, 3, 5.5)] },
  image: { body: [box(3, 4, 18, 16, 2.5)], dot: [disc(8.3, 9, 1.9), 'M4 19.5l5-5.5 2.8 2.8L16 11.5l4.5 5V18a1.5 1.5 0 0 1-1.5 1.5z'] },
  inbox: { body: ['M6.5 4.5h11L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z'], block: ['M3 13.5h5l1.5 2.5h5l1.5-2.5h5V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'] },
  info: { plate: [`${roundel}${disc(12, 7.3, 1.7)}${'M9.5 10.3h4v5.7h1.5v2.3H9.3V16h1.5v-3.4H9.5z'}`] },
  'line-chart': { line: ['M3.5 3.5V18a2.5 2.5 0 0 0 2.5 2.5h14.5', 'M8 15l3.7-4.5 3 2.5 4.8-6.5'], plate: [disc(19.3, 6.5, 2.3), disc(11.7, 10.5, 2.1)] },
  link: { line: ['M10 7.5H7.5a4.5 4.5 0 0 0 0 9H10', 'M14 7.5h2.5a4.5 4.5 0 0 1 0 9H14', 'M8.5 12h7'].map((d) => move(d, { deg: 315 })) },
  loader: { plate: Array.from({ length: 8 }, (_, i) => move(disc(12, 4.3, 2.5 - i * 0.2), { deg: i * -45 })) },
  lock: { body: [lockBody], line: ['M7.5 10V8a4.5 4.5 0 0 1 9 0v2'], dot: [disc(12, 14.5, 1.9), box(11, 14.5, 2, 4, 0.8)] },
  mail: { body: [box(3, 5, 18, 14, 2.5)], detail: ['M4 7l8 6 8-6'] },
  'map-pin': { plate: [`M12 1.9a8.1 8.1 0 0 1 8.1 8.1c0 4.8-3.5 8.3-8.1 12.4-4.6-4.1-8.1-7.6-8.1-12.4A8.1 8.1 0 0 1 12 1.9z${disc(12, 10, 3.2)}`] },
  megaphone: { body: ['M8.5 7.5L19 3.5v14L8.5 13.5z'], block: ['M8.5 7.5H6a3 3 0 0 0 0 6h2.5z'], line: ['M7 14l1.5 6.5h2.5L10 14.5', 'M21.3 9v3'] },
  menu: { block: [6, 12, 18].map((y) => box(3.5, y - 0.4, 17, 0.8)) },
  message: { body: ['M5.5 4h13A2.5 2.5 0 0 1 21 6.5v8a2.5 2.5 0 0 1-2.5 2.5H12l-4.5 4v-4h-2A2.5 2.5 0 0 1 3 14.5v-8A2.5 2.5 0 0 1 5.5 4z'], dot: [7.7, 12, 16.3].map((x) => disc(x, 10.5, 1.4)) },
  messages: { line: ['M6 14l-2.5 1.7V5.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2'], body: ['M10.5 9H19a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2v3l-3.5-3h-5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z'] },
  minus: { block: [box(4, 11.3, 16, 1.4)] },
  // 足付きテレビ
  monitor: { body: [box(3, 6.5, 18, 12, 2.5)], line: ['M8.5 3L12 6.2 15.5 3', 'M7.5 19l-1 2M16.5 19l1 2'], detail: [box(6.3, 9.7, 7.7, 5.6, 1.5)], dot: [disc(17.5, 10.7, 1.3), disc(17.5, 14.5, 1.3)] },
  moon: { body: ['M13.5 3.5a8.8 8.8 0 1 0 7 11.5A7.5 7.5 0 0 1 13.5 3.5z'], plate: [poly(18, 3, 18.9, 5.1, 21, 6, 18.9, 6.9, 18, 9, 17.1, 6.9, 15, 6, 17.1, 5.1)] },
  music: { line: ['M9 17.5V5.5l11-2V15.5'], block: ['M9 5.5l11-2v2.5l-11 2z'], plate: [disc(6.5, 17.8, 3.5), disc(17.5, 15.8, 3.5)] },
  package: { body: [box(4, 8.5, 16, 12.5, 1.5)], block: ['M6.5 3.5h11L20 8.5H4z'], detail: ['M9.5 13h5'] },
  pencil: { body: [move(box(9, 2, 6, 14, 0.5), { deg: 45, dx: 1 })], block: [move(poly(9, 16, 15, 16, 12, 21), { deg: 45, dx: 1 }), move(box(9, 2, 6, 1.8), { deg: 45, dx: 1 })] },
  // 黒電話
  phone: { body: ['M8 10.5h8l3.5 7a2 2 0 0 1-1.8 3H6.3a2 2 0 0 1-1.8-3z'], block: ['M3 9.5V8c0-2.5 4-4 9-4s9 1.5 9 4v1.5h-4.5V7.7h-9v1.8z'], detail: [disc(12, 15.2, 2)] },
  'pie-chart': { body: ['M10.5 4.5V13.5H19.5A9 9 0 1 1 10.5 4.5z'], block: ['M14.5 3.5a7 7 0 0 1 6 6h-6z'] },
  pin: { body: ['M8.5 4h7l-.7 6c2 .8 3.2 2.2 3.2 4.5H6c0-2.3 1.2-3.7 3.2-4.5z'], block: [box(7.5, 3.5, 9, 0.7)], line: ['M12 14.5V21'] },
  play: { block: ['M7 5.5c0-1 1-1.5 1.8-1l9.7 6.3c.8.5.8 1.8 0 2.3l-9.7 6.4c-.8.5-1.8 0-1.8-1z'] },
  plus: { block: [box(11.3, 4, 1.4, 16), box(4, 11.3, 16, 1.4)] },
  power: { line: ['M7.2 6a8.3 8.3 0 1 0 9.6 0'], block: [box(11.5, 3.5, 1, 8)] },
  receipt: { body: ['M5 3h14v18l-2.3-1.7L14.3 21 12 19.3 9.7 21l-2.4-1.7L5 21z'], detail: ['M8.7 7.5h6.6M8.7 11.5h6.6M8.7 15.3h2.6'] },
  redo: { line: back.map(mirror), block: backHead.map(mirror) },
  refresh: { line: [...swirl, ...swirl.map((d) => move(d, { deg: 180 }))], block: [swirlHead, move(swirlHead, { deg: 180 })] },
  save: { body: ['M5.5 3.5H16l4.5 4.5v10.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z'], block: [box(8, 3.5, 6.5, 4)], detail: ['M7.5 20v-6.5h9V20'] },
  scissors: { body: [disc(6.5, 18, 2.7), disc(17.5, 18, 2.7)], line: ['M8 15.7L16.5 3.5', 'M16 15.7L7.5 3.5'], dot: [disc(12, 10.2, 1.8)] },
  search: { body: [disc(10.5, 10.5, 7)], detail: ['M7.3 10.5a3.2 3.2 0 0 1 3.2-3.2'], block: [move(box(11.3, 19.5, 1.4, 4.2), { deg: 315, scale: 1 })] },
  // 紙飛行機
  send: { body: ['M21 3.5L3 10l5.5 3.5z', 'M21 3.5L13.5 20.5 11 14z'], line: ['M8.5 13.5v5l3-3.5'] },
  // 縦に積んだラジオ
  server: { body: [box(3, 3.5, 18, 7.5, 2), box(3, 13.5, 18, 7.5, 2)], dot: [disc(7.5, 7.25, 1.6), disc(7.5, 17.25, 1.6)], detail: ['M12.5 7.25h4.5M12.5 17.25h4.5'] },
  settings: { body: [disc(12, 12, 6)], block: around(box(11, 3.3, 2, 2.2), 8), dot: [disc(12, 12, 2.5)] },
  share: { line: ['M7 12l10-6M7 12l10 6'], plate: [disc(6.3, 12, 3.7), disc(17.5, 5.7, 3.3), disc(17.5, 18.3, 3.3)] },
  'shield-check': { body: ['M12 3c2.5 1.5 5 2.3 8 2.5v6.3c0 4.3-3 7.2-8 9.2-5-2-8-4.9-8-9.2V5.5C7 5.3 9.5 4.5 12 3z'], detail: ['M8.3 12l2.7 2.8 4.8-5.3'] },
  sliders: { line: ['M3.5 6h17M3.5 12h17M3.5 18h17'], plate: [disc(15.5, 6, 3), disc(8, 12, 3), disc(14, 18, 3)] },
  smile: { body: [disc(12, 12, 9)], dot: [disc(8.7, 9.3, 1.5), disc(15.3, 9.3, 1.5), 'M7.3 13h9.4a4.7 4.7 0 0 1-9.4 0z'] },
  sort: { line: ['M7 4v11'], block: [poly(3.5, 14.5, 10.5, 14.5, 7, 20), box(14, 4.5, 6.5, 0.7), box(14, 11, 4.5, 0.7), box(14, 17.5, 2.2, 0.7)] },
  star: { block: [star] },
  sun: { block: [disc(12, 12, 3.7)], line: around('M12 5V3.3', 8) },
  tag: { body: ['M12.3 3.5H19a1.5 1.5 0 0 1 1.5 1.5v6.7a2 2 0 0 1-.6 1.4l-6.8 6.8a2 2 0 0 1-2.8 0l-6.2-6.2a2 2 0 0 1 0-2.8l6.8-6.8a2 2 0 0 1 1.4-.6z'], dot: [disc(16, 8, 1.9)] },
  target: { body: [disc(12, 12, 9)], detail: [disc(12, 12, 4.9)], dot: [disc(12, 12, 1.9)] },
  terminal: { body: [box(3, 4, 18, 16, 2.5)], detail: ['M7 9l3.2 3L7 15', 'M13 15.5h4'] },
  // ふた付きのごみバケツ
  trash: { body: ['M5.5 9h13l-1.2 10.3a2 2 0 0 1-2 1.7H8.7a2 2 0 0 1-2-1.7z'], block: [box(3.7, 6.8, 16.6, 1.7)], line: ['M9.5 6.5V5.3a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v1.2'], detail: ['M10 12.5l.3 4.5M14 12.5l-.3 4.5'] },
  'trending-down': { line: [move(rise, { flip: true, deg: 180 })], block: [move(riseHead, { flip: true, deg: 180 })] },
  'trending-up': { line: [rise], block: [riseHead] },
  // オート三輪
  truck: { body: [box(2.8, 7.5, 10.5, 9, 1), 'M13.3 5.5h3.2c1 0 1.7.5 2 1.3l1 3.2c1 .3 1.7 1.2 1.7 2.5v4h-7.9z'], plate: [disc(7.3, 18.2, 2.9), disc(18, 18.2, 2.9)], detail: ['M16 10.2h3'] },
  undo: { line: back, block: backHead },
  unlock: { body: [lockBody], line: ['M7.5 10V7.5a4.5 4.5 0 0 1 8.7-1.5'], dot: [disc(12, 14.5, 1.9), box(11, 14.5, 2, 4, 0.8)] },
  upload: { block: [poly(12, 3.5, 17.5, 9.5, 13.5, 9.5, 13.5, 15, 10.5, 15, 10.5, 9.5, 6.5, 9.5)], line: [tray] },
  user: { plate: [disc(12, 7.7, 4.9)], body: ['M4 20.5c.3-4.3 3.5-6.5 8-6.5s7.7 2.2 8 6.5z'] },
  users: { plate: [disc(8.7, 8.5, 4.3)], body: ['M2.8 20c.3-3.7 2.5-5.5 5.9-5.5s5.6 1.8 5.9 5.5z'], line: ['M16 5.2a3.5 3.5 0 0 1 0 6.7', 'M18 15c1.9.8 3 2.5 3.2 5'] },
  // 8 ミリカメラ
  video: { body: [box(3, 11, 12, 9.5, 2)], plate: [`${disc(6, 5.7, 3.3)}${disc(6, 5.7, 1.1)}`, `${disc(13, 6, 3)}${disc(13, 6, 1)}`], block: ['M17.5 14.3l3.5-2v7l-3.5-2z'] },
  'volume-2': { body: [poly(3.5, 9, 6.8, 9, 11.5, 5, 11.5, 19, 6.8, 15, 3.5, 15)], line: ['M15 8.8a4.6 4.6 0 0 1 0 6.4', 'M17.8 6a8.6 8.6 0 0 1 0 12'] },
  'volume-x': { body: [poly(3.5, 9, 6.8, 9, 11.5, 5, 11.5, 19, 6.8, 15, 3.5, 15)], line: ['M15 9l5.5 6', 'M20.5 9L15 15'] },
  'more-horizontal': { block: [disc(5, 12, 2.2), disc(12, 12, 2.2), disc(19, 12, 2.2)] },
  // がま口
  wallet: { body: ['M6 9h12c2 2 3 4.5 3 7 0 3-1.5 4.5-4 4.5H7c-2.5 0-4-1.5-4-4.5 0-2.5 1-5 3-7z'], line: ['M5.5 9c0-2.5 2.5-3.5 6.5-3.5s6.5 1 6.5 3.5'], plate: [disc(10.3, 4, 1.9), disc(13.7, 4, 1.9)], detail: ['M9.5 14.5h5'] },
  x: { block: [box(11.3, 3, 1.4, 18), box(3, 11.3, 18, 1.4)].map((d) => move(d, { deg: 45, scale: 0.95 })) },
  'x-circle': { plate: [`${roundel}${move(poly(10.6, 6, 13.4, 6, 13.4, 10.6, 18, 10.6, 18, 13.4, 13.4, 13.4, 13.4, 18, 10.6, 18, 10.6, 13.4, 6, 13.4, 6, 10.6, 10.6, 10.6), { deg: 45 })}`] },
  yen: { plate: [`${roundel}M7.2 5.8h2.9L12 9.5l1.9-3.7h2.9L14 11h2v1.7h-2.7v1.2H16v1.7h-2.7v2.6h-2.6v-2.6H8v-1.7h2.7v-1.2H8V11h2z`] },
  // 矢印・移動
  'arrow-up-left': { block: [move(arrow, { deg: 225 })] },
  'arrow-down-left': { block: [move(arrow, { deg: 135 })] },
  'arrow-down-right': { block: [move(arrow, { deg: 45 })] },
  'arrow-left-right': { line: ['M9 7.5h11', 'M4 16.5h11'], block: [poly(3.5, 7.5, 8.5, 4, 8.5, 11), poly(20.5, 16.5, 15.5, 13, 15.5, 20)] },
  'arrow-up-down': { line: ['M7.5 9v11', 'M16.5 4v11'], block: [poly(7.5, 3.5, 4, 8.5, 11, 8.5), poly(16.5, 20.5, 13, 15.5, 20, 15.5)] },
  'corner-up-left': corner,
  'corner-up-right': turned(corner, { flip: true }),
  'corner-down-right': turned(corner, { deg: 180 }),
  'chevrons-left': { block: pair(move(angle, { flip: true, scale: 0.9 }), 3.7) },
  'chevrons-right': { block: pair(move(angle, { scale: 0.9 }), 3.7) },
  'chevrons-up': { block: pair(move(angle, { deg: 270, scale: 0.9 }), 0, 3.7) },
  'chevrons-down': { block: pair(move(angle, { deg: 90, scale: 0.9 }), 0, 3.7) },
  'arrow-up-circle': { plate: [roundel + move(arrow, { deg: 270, scale: 0.75 })] },
  'arrow-down-circle': { plate: [roundel + move(arrow, { deg: 90, scale: 0.75 })] },
  'arrow-left-circle': { plate: [roundel + move(arrow, { deg: 180, scale: 0.75 })] },
  'arrow-right-circle': { plate: [roundel + move(arrow, { scale: 0.75 })] },
  'log-in': { line: ['M13 3.5h5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-5', 'M3.5 12H9'], block: [poly(9, 7.5, 15, 12, 9, 16.5)] },
  'log-out': { line: ['M11 3.5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h5', 'M9 12h6'], block: [poly(15, 7.5, 21, 12, 15, 16.5)] },
  maximize: { block: [...around(poly(3.5, 3.5, 9, 3.5, 3.5, 9), 4)], line: ['M5 5l14 14M19 5L5 19'] },
  minimize: { block: [...around(poly(10, 10, 4.5, 10, 10, 4.5), 4)], line: around('M3.5 3.5L8 8', 4) },
  move: { line: ['M12 6v12M6 12h12'], block: around(poly(12, 2.7, 15, 6.5, 9, 6.5), 4) },
  map: { body: ['M3.5 6.5L9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20z'], detail: ['M9 4.5v13M15 6.5v13'] },
  // 方位磁石の針
  navigation: { body: ['M20.5 3.5L3.5 10.3l7 3.2 3.2 7z'], block: [poly(20.5, 3.5, 13.7, 20.5, 10.5, 13.5)] },
  'more-vertical': { block: [disc(12, 5, 1.2), disc(12, 12, 1.2), disc(12, 19, 1.2)] },
  // 編集・道具
  'plus-circle': { plate: [`${roundel}${poly(10.6, 6.5, 13.4, 6.5, 13.4, 10.6, 17.5, 10.6, 17.5, 13.4, 13.4, 13.4, 13.4, 17.5, 10.6, 17.5, 10.6, 13.4, 6.5, 13.4, 6.5, 10.6, 10.6, 10.6)}`] },
  'minus-circle': { plate: [`${roundel}${box(6.5, 10.6, 11, 2.8, 0.4)}`] },
  'rotate-cw': { line: ['M19.5 13.5A7.7 7.7 0 1 1 17 6.7'], block: [poly(20.5, 3.5, 20.5, 10, 14, 8.7)] },
  'rotate-ccw': { line: ['M4.5 13.5A7.7 7.7 0 1 0 7 6.7'], block: [poly(3.5, 3.5, 3.5, 10, 10, 8.7)] },
  'zoom-in': { ...lens, detail: [plusAt(10.5, 10.5, 3)] },
  'zoom-out': { ...lens, detail: [minusAt(10.5, 10.5, 3)] },
  paperclip: { line: ['M19.5 11.5l-7.8 7.8a4.8 4.8 0 0 1-6.8-6.8l7.7-7.7a3.2 3.2 0 0 1 4.6 4.6l-7.2 7.2a1.5 1.5 0 0 1-2.2-2.2l6.2-6.2'] },
  // 茶箱
  archive: { body: ['M4.5 9v9.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V9z'], block: [box(3, 4, 18, 4.5, 1)], detail: ['M10 13h4'] },
  key: { body: [disc(7.7, 16.3, 4.5)], line: ['M11 13l8.7-8.7M16 8l3 3'], dot: [disc(7.7, 16.3, 1.3)] },
  printer: { body: [box(3, 8.5, 18, 9, 2)], block: [box(7.5, 3.5, 9, 4.5, 0.5)], plate: [`${box(6, 13, 12, 8.8, 1)}${box(8.3, 15, 7.4, 1.5)}${box(8.3, 18, 5, 1.5)}`], dot: [disc(17.7, 11, 1)] },
  // スパナ
  wrench: { body: ['M15.7 3.3a5.5 5.5 0 0 0-7 7l-5 5a3.5 3.5 0 0 0 5 5l5-5a5.5 5.5 0 0 0 7-7L17.3 11.5 13.7 10.3 12.5 6.7z'], dot: [disc(6.3, 17.7, 1.1)] },
  palette: { body: ['M12 3.5a8.7 8.7 0 1 0 0 17.3c1.7 0 2.3-1.2 2-2.5-.4-1.8.6-2.8 2.3-2.8h1.7c1.7 0 2.8-1.2 2.8-3C20.8 7.3 17 3.5 12 3.5z'], dot: [disc(7.8, 12.5, 1.5), disc(9.8, 8.2, 1.5), disc(14.8, 8.2, 1.5)] },
  // 角の丸い消しゴムと紙の帯
  eraser: { body: [move(box(5.5, 7.5, 13, 8, 1.7), { deg: 315, dx: 0, dy: -1.2 })], block: [move('M5.5 9.2a1.7 1.7 0 0 1 1.7-1.7h4.3v8H7.2a1.7 1.7 0 0 1-1.7-1.7z', { deg: 315, dy: -1.2 })], line: ['M12.5 20.5h8'] },
  ruler: { body: [move(box(8, 2.5, 8, 19, 1), { deg: 45 })], detail: [move('M8 6.5h2.5M8 10.2h3.5M8 13.9h2.5M8 17.5h3.5', { deg: 45 })] },
  crop: { line: ['M7 3.5V15a2 2 0 0 0 2 2h11.5', 'M3.5 7H15a2 2 0 0 1 2 2v11.5'] },
  // 魔法のステッキ
  wand: { line: ['M4 20.5l8-8', 'M4 6h.01M20 17.5h.01'], block: [move(star, { scale: 0.56, dx: 4.5, dy: -4.7 })] },
  clipboard: { body: [board], block: [clasp] },
  'clipboard-check': { body: [board], block: [clasp], detail: ['M8 13.5l3 3 5-6'] },
  'clipboard-list': { body: [board], block: [clasp], detail: ['M8.5 11.5h7M8.5 16h4'] },
  // 文章・レイアウト
  'align-left': { line: ['M4 5h16M4 9.7h9M4 14.4h16M4 19h9'] },
  'align-center': { line: ['M4 5h16M7.5 9.7h9M4 14.4h16M7.5 19h9'] },
  'align-right': { line: ['M4 5h16M11 9.7h9M4 14.4h16M11 19h9'] },
  list: { line: ['M10 6h10M10 12h10M10 18h10'], block: [disc(4.7, 6, 0.8), disc(4.7, 12, 0.8), disc(4.7, 18, 0.8)] },
  'list-ordered': { line: ['M11.5 6H20M11.5 12H20M11.5 18H20', 'M4 4.5l1.7-1V9M4 15c.3-1.8 3.5-1.5 3 .5-.3 1.3-2 2.3-3 4h3.5'] },
  'list-check': { line: ['M12 6h8M12 12h8M12 18h8', 'M3.5 6l1.5 1.5L8 4.3M3.5 12l1.5 1.5 3-3.2M3.5 18l1.5 1.5 3-3.2'] },
  bold: { plate: [`M4.5 3h9.3c3.3 0 5.2 1.8 5.2 4.6 0 1.7-.8 3-2.1 3.7 2 .6 3.1 2.2 3.1 4.4 0 3.3-2.3 5.3-6 5.3H4.5z${box(9, 6.7, 5, 2.9, 1.4)}${box(9, 13.5, 5.7, 3.6, 1.7)}`] },
  italic: { line: ['M10.5 4h8M5.5 20h8M14.7 4L9.3 20'] },
  underline: { line: ['M7 3.5V10c0 3.2 1.8 5 5 5s5-1.8 5-5V3.5', 'M4.5 20h15'] },
  type: { line: ['M4.5 8V4h15v4M12 4v16M8.5 20h7'] },
  quote: { plate: ['M10.5 9.5c0 4.7-2 7.7-6 9.2l-1.2-2.2c1.9-.9 3-2 3.3-3.3a3.9 3.9 0 1 1 3.9-3.7z', 'M20.7 9.5c0 4.7-2 7.7-6 9.2l-1.2-2.2c1.9-.9 3-2 3.3-3.3a3.9 3.9 0 1 1 3.9-3.7z'] },
  sidebar: { body: [box(3, 4, 18, 16, 2)], block: ['M5 4h4v16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'] },
  columns: { body: [box(3, 4, 7, 16, 1.5), box(14, 4, 7, 16, 1.5)] },
  table: { body: [box(3, 4, 18, 16, 2)], block: [box(3, 4, 18, 3.5, 1)], detail: ['M3.5 14h17M10 8v11.5'] },
  // 重箱
  layers: { body: [poly(12, 3.5, 20.5, 8, 12, 12.5, 3.5, 8)], line: ['M3.5 12.3l8.5 4.5 8.5-4.5', 'M3.5 16.5L12 21l8.5-4.5'] },
  // ファイル・開発
  'file-plus': sheetOf(plusAt(12, 15)),
  'file-minus': sheetOf(minusAt(12, 15)),
  'file-check': sheetOf(checkAt(12, 15)),
  'file-x': sheetOf(crossAt(12, 15)),
  'file-code': sheetOf('M10 12.2L7.7 15l2.3 2.8M14 12.2l2.3 2.8-2.3 2.8'),
  'folder-plus': folderOf(plusAt(12, 14)),
  'folder-minus': folderOf(minusAt(12, 14)),
  'folder-check': folderOf(checkAt(12, 14)),
  'folder-x': folderOf(crossAt(12, 14)),
  'cloud-upload': { line: ['M7.5 16.5h-.8A4 4 0 0 1 6.5 8.5a6 6 0 0 1 11.5-.8 4.5 4.5 0 0 1 .3 8.8H17', 'M12 20.5V15'], block: [poly(12, 11, 15.5, 15, 8.5, 15)] },
  'cloud-download': { line: ['M7.5 15h-.8A4 4 0 0 1 6.5 7.5a6 6 0 0 1 11.5-.8 4.3 4.3 0 0 1 .3 8.3H17', 'M12 11v5'], block: [poly(12, 21, 15.5, 16.7, 8.5, 16.7)] },
  'cloud-check': { body: [cloud], detail: ['M8.5 13.5l2.7 2.7 4.6-5'] },
  'cloud-off': { line: ['M10 5.8a6 6 0 0 1 7.9 4.4 4.7 4.7 0 0 1 2.7 6.3', 'M6.4 11A4.3 4.3 0 0 0 7 19.5h9.5', 'M4 4l16 16'] },
  'git-commit': { body: [disc(12, 12, 4)], line: ['M3.5 12H8M16 12h4.5'], dot: [disc(12, 12, 1.3)] },
  'git-merge': { line: ['M6.5 8v8M6.5 8c.5 3.5 3 5.5 8 5.5'], block: [disc(6.5, 5.5, 1.7), disc(6.5, 18.5, 1.7), disc(17.5, 13.5, 1.7)] },
  'git-pull-request': { line: ['M6 8v8M18 16v-6.5a3 3 0 0 0-3-3h-1'], block: [disc(6, 5.5, 1.7), disc(6, 18.5, 1.7), disc(18, 18.5, 1.7), poly(10.5, 6.5, 14, 3.5, 14, 9.5)] },
  // ブリキのロボット
  bot: { body: [box(5, 8, 14, 12.5, 1.5)], line: ['M12 8V5.5M3 12.5v3.5M21 12.5v3.5'], block: [disc(12, 4.3, 0.8)], dot: [disc(9, 12.3, 1.5), disc(15, 12.3, 1.5)], detail: ['M9 16.7h6'] },
  'qr-code': { body: [box(4, 4, 6, 6, 0.7), box(14, 4, 6, 6, 0.7), box(4, 14, 6, 6, 0.7)], block: [box(14, 14, 1.2, 1.2), box(18.8, 14, 1.2, 1.2), box(16.4, 16.6, 1.2, 1.2), box(14, 19, 1.2, 1.2), box(18.8, 19, 1.2, 1.2)] },
  // 人・連絡
  'user-plus': personWith(plusAt(18.3, 9, 2.7)),
  'user-minus': personWith(minusAt(18.3, 9, 2.7)),
  'user-check': personWith(checkAt(18, 9)),
  'user-x': personWith(crossAt(18.3, 9, 2.2)),
  'user-circle': { body: [disc(12, 12, 8.8)], dot: [disc(12, 9.7, 3.2), 'M5.8 18c.9-2.7 3-4.2 6.2-4.2s5.3 1.5 6.2 4.2a9 9 0 0 1-12.4 0z'] },
  // 定期券
  'id-card': { body: [box(3, 5, 18, 14.5, 2)], dot: [disc(8.3, 10.3, 2), 'M5.3 16.2c.2-2.2 1.2-3.3 3-3.3s2.8 1.1 3 3.3z'], detail: ['M14.5 10.3H17M14.5 14.5H17'] },
  'mail-open': { body: ['M12 3.5l8.5 5.7V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V9.2z'], detail: ['M4 10l8 5.5 8-5.5'] },
  'message-text': { body: [talk], detail: ['M7.5 8.5h9M7.5 12.2h5'] },
  'message-plus': { body: [talk], detail: [plusAt(12, 10.3, 3)] },
  'message-question': { body: [talk], detail: ['M9.7 8.3c.3-2.3 4.7-2.2 4.6.2 0 1.5-2.3 1.5-2.3 2.9'], dot: [disc(12, 14, 1.1)] },
  newspaper: { body: ['M16.5 9H21v9a2 2 0 0 1-2 2h-2.5z', 'M3.5 4h13v16h-11a2 2 0 0 1-2-2z'], dot: [box(6, 6.7, 8, 4, 0.4)], detail: ['M6.8 14h6.4M6.8 17.2h3.7'] },
  // 「あ」と A
  languages: { line: ['M3.5 6.5h8.5M7 3.5c-.5 4 0 7 1.5 10M10.5 7.5c-1 3.5-3 5.5-5 5.5-2.3 0-2-3.7 2.5-4 3.5-.2 4.5 3 2 4.7', 'M13.5 20.5L17.2 12l3.7 8.5M14.7 18h5'] },
  'thumbs-up': thumb,
  'thumbs-down': turned(thumb, { deg: 180 }),
  frown: { plate: [`${face}M7 17.2a5.3 4.7 0 0 1 10 0l-2.2.6a3 2.5 0 0 0-5.6 0z`] },
  meh: { plate: [`${face}${box(7.3, 14, 9.4, 2.3, 1.1)}`] },
  rss: { line: ['M4 10.5a9.5 9.5 0 0 1 9.5 9.5', 'M4 4a16 16 0 0 1 16 16'], block: [disc(5.3, 18.7, 1.2)] },
  // ラジオの電波塔
  broadcast: { line: ['M12 11L8 20.5M12 11l4 9.5M9.7 17h4.6', 'M7.5 13a6 6 0 0 1 0-8M16.5 13a6 6 0 0 0 0-8M4.5 15.5a10 10 0 0 1 0-12M19.5 15.5a10 10 0 0 0 0-12'], block: [disc(12, 9, 1.2)] },
  wifi: { line: ['M3.5 9.5a12.5 12.5 0 0 1 17 0M7 14a7.5 7.5 0 0 1 10 0'], block: [disc(12, 18.7, 1.2)] },
  'wifi-off': { line: ['M3.5 9.5a12.5 12.5 0 0 1 3.5-2.3M12.5 6.2a12.5 12.5 0 0 1 8 3.3M7 14a7.5 7.5 0 0 1 3.5-1.8', 'M4 4l16 16'], block: [disc(12, 18.7, 1.2)] },
  bluetooth: { line: ['M6.5 7.5l10.5 9-5 4V3.5l5 4-10.5 9'] },
  // 音・映像・機器
  pause: { block: [box(5.5, 5, 4, 14, 0.8), box(14.5, 5, 4, 14, 0.8)] },
  stop: { block: [box(5, 5, 14, 14, 1.5)] },
  'skip-forward': { block: [wedge], line: ['M19 5v14'] },
  'skip-back': { block: [mirror(wedge)], line: ['M5 5v14'] },
  'fast-forward': { block: pair(poly(8.5, 6, 16, 12, 8.5, 18), 4.5) },
  rewind: { block: pair(poly(15.5, 6, 8, 12, 15.5, 18), 4.5) },
  'play-circle': { plate: [roundel + poly(8.7, 6.7, 17.7, 12, 8.7, 17.3)] },
  'pause-circle': { plate: [roundel + box(7.7, 7.2, 3, 9.6, 0.6) + box(13.3, 7.2, 3, 9.6, 0.6)] },
  'stop-circle': { plate: [roundel + box(7.7, 7.7, 8.6, 8.6, 1)] },
  repeat: { line: ['M4 11.5V9.5a3 3 0 0 1 3-3h8.5', 'M20 12.5v2a3 3 0 0 1-3 3H8.5'], block: [poly(20, 6.5, 15.5, 3.3, 15.5, 9.7), poly(4, 17.5, 8.5, 14.3, 8.5, 20.7)] },
  shuffle: { line: ['M4 7.5h2.5c4.5 0 5.5 9 10 9M4 16.5h2.5c1.5 0 2.6-1 3.5-2.3M13.3 9.5c.8-1.2 1.8-2 3.2-2'], block: [poly(20.5, 7.5, 16.5, 4.5, 16.5, 10.5), poly(20.5, 16.5, 16.5, 13.5, 16.5, 19.5)] },
  'volume-1': { block: [speaker], line: ['M16.5 8.5a5 5 0 0 1 0 7'] },
  // のど自慢のマイク
  mic: { body: [box(8, 3.3, 8, 11, 4)], line: ['M4.5 11.5c0 4 2.8 6.5 7.5 6.5s7.5-2.5 7.5-6.5', 'M12 18v2.5M8.5 20.7h7'], detail: ['M8.5 7.5h7M8.5 10.7h7'] },
  'mic-off': { line: ['M9 5a4 4 0 0 1 7 2.3v3M8 9v1.3a4 4 0 0 0 5 3.8', 'M4.5 11.5c0 4 2.8 6.5 7.5 6.5 1.3 0 2.5-.2 3.5-.6M19.5 11.5c0 .8-.1 1.5-.4 2.2', 'M12 18v2.5M8.5 20.7h7', 'M4 4l16 16'] },
  headphones: { line: ['M4.5 14V12a7.5 7.5 0 0 1 15 0v2'], block: [box(4, 14, 3.5, 6, 1), box(16.5, 14, 3.5, 6, 1)] },
  'video-off': { line: ['M10 6h3.5a2 2 0 0 1 2 2v3l5-3v8M15 15.5v.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 1.5-2', 'M4 4l16 16'] },
  laptop: { body: [box(5, 4.5, 14, 10.5, 1.5)], block: [poly(4, 18.5, 20, 18.5, 20.5, 19.5, 3.5, 19.5)], detail: ['M8.5 8h3'] },
  smartphone: { body: [box(6.5, 3, 11, 18, 2)], block: [box(6.5, 17, 11, 4, 1)], detail: ['M10.5 6.3h3'] },
  tablet: { body: [box(4.5, 3, 15, 18, 2)], dot: [disc(12, 17.5, 1.3)], detail: ['M5 14.3h14'] },
  // タイプライターの丸いキー
  keyboard: { body: [box(3, 6, 18, 12.5, 2)], dot: [6.7, 10.2, 13.8, 17.3].map((x) => disc(x, 10.2, 1.2)), detail: ['M8.5 14.7h7'] },
  mouse: { body: [box(5.5, 4.5, 13, 16.5, 6)], line: ['M12 4.5V3'], detail: ['M6 11.3h12M12 5v6'] },
  'hard-drive': { body: ['M7 4.5h10L20.5 13v4.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V13z'], detail: ['M4 13h16'], dot: [disc(7.5, 16.3, 1.1), disc(11, 16.3, 1.1)] },
  plug: { block: ['M6 9.5h12v2.5c0 2.7-2 4.5-6 4.5s-6-1.8-6-4.5z'], line: ['M9 3.5v5M15 3.5v5M12 17v3.5'] },
  // ファミリーなゲーム機の四角いコントローラー
  gamepad: { body: [box(3, 6.5, 18, 11, 2)], detail: ['M8 9.7v4.6M5.7 12h4.6'], dot: [disc(14.5, 13.3, 1.4), disc(17.9, 11, 1.4)] },
  battery: { ...cell, dot: [box(5.5, 9.5, 2.5, 5, 0.4), box(9.25, 9.5, 2.5, 5, 0.4), box(13, 9.5, 2.5, 5, 0.4)] },
  'battery-low': { ...cell, dot: [box(5.5, 9.5, 2.5, 5, 0.4)] },
  'battery-charging': { ...cell, dot: [poly(11.7, 8.3, 6.3, 12.8, 9.8, 12.8, 9, 15.7, 14.7, 11.2, 11.1, 11.2)] },
  // 状態
  shield: { body: [shield], dot: ['M12 6v11.7c-3-1.3-4.9-3.3-4.9-6V7.7c1.8-.3 3.4-.8 4.9-1.7z'] },
  'shield-x': { body: [shield], detail: [crossAt(12, 11.7, 2.7)] },
  'shield-alert': { body: [shield], detail: ['M12 7.7v4.8'], dot: [disc(12, 15.7, 1.2)] },
  'alert-circle': { plate: [`${roundel}${box(10.5, 5.5, 3, 8.3, 1.5)}${disc(12, 17, 1.7)}`] },
  // 交通標識
  ban: { body: [disc(12, 12, 8.7)], line: ['M6 6l12 12'] },
  circle: { body: [disc(12, 12, 8.5)] },
  square: { body: [box(4, 4, 16, 16, 1.5)] },
  bookmark: { body: ['M8 3h8a2 2 0 0 1 2 2v15.5l-6-4.3-6 4.3V5a2 2 0 0 1 2-2z'], block: ['M8 3h8a2 2 0 0 1 2 2v2H6V5a2 2 0 0 1 2-2z'] },
  // 小旗
  flag: { line: ['M5 3.5v17'], block: ['M5 5c4.5-2 7.5 2 14.5 0-1 3-1 5.5 0 8.5-7 2-10-2-14.5 0z'] },
  hourglass: { body: ['M6.5 4.5h11c0 4-1.8 5.5-4.5 7.5 2.7 2 4.5 3.5 4.5 7.5h-11c0-4 1.8-5.5 4.5-7.5-2.7-2-4.5-3.5-4.5-7.5z'], line: ['M5 4h14M5 20h14'], dot: ['M8 18.7c.8-2.2 2-3 4-3s3.2.8 4 3z'] },
  timer: { body: [disc(12, 13.5, 7.5)], line: ['M9.5 3.3h5M12 3.3V6M19 6l.7.7'], detail: ['M12 9.5v4l2.7 1.7'] },
  activity: { line: ['M3 12.5h4l3-8 4.5 15 2.5-7h4'] },
  // 裸電球
  lightbulb: { body: ['M9 15.5c-.3-1.7-3-3-3-6.5a6 6 0 0 1 12 0c0 3.5-2.7 4.8-3 6.5z'], block: [box(9.5, 18, 5, 2.5, 0.8)], detail: ['M10 10l1 1.5 1-1.5 1 1.5 1-1.5'] },
  sparkles: { block: [move(star, { scale: 0.72, dx: -2.7, dy: 1.5 }), move(star, { scale: 0.3, dx: 7, dy: -7.5 }), move(star, { scale: 0.3, dx: 7, dy: 6.5 })] },
  trophy: { body: ['M7 4h10v5c0 3.3-1.8 5.5-5 5.5S7 12.3 7 9z'], line: ['M7 5.5H3.7c0 3 1.2 5 4 5.5M17 5.5h3.3c0 3-1.2 5-4 5.5M12 14.5v4'], block: [box(8, 18.5, 8, 2, 0.5)] },
  // 花まるの賞状飾り
  award: { body: [disc(12, 9, 6)], block: [poly(8, 15.5, 11.3, 16.2, 9.5, 21, 6, 20.5), poly(16, 15.5, 12.7, 16.2, 14.5, 21, 18, 20.5)], dot: [move(star, { scale: 0.36, dy: -3.2 })] },
  crown: { body: ['M3.5 7.5l4.7 3.7L12 5l3.8 6.2 4.7-3.7L18.7 18H5.3z'], block: [box(5.3, 18, 13.4, 1.7)], dot: [disc(12, 13.5, 1.5)] },
  puzzle: { body: ['M4 8.5h4.5a2.7 2.7 0 1 1 5 0H18v4a2.7 2.7 0 1 1 0 5v3H4z'] },
  // 予定・仕事・お金
  'calendar-plus': calendarOf(plusAt(12, 15)),
  'calendar-minus': calendarOf(minusAt(12, 15)),
  'calendar-check': calendarOf(checkAt(12, 15)),
  'calendar-x': calendarOf(crossAt(12, 15)),
  dollar: { body: [disc(12, 12, 8.8)], detail: ['M15 9.3c-.4-1.2-1.4-1.8-3-1.8-1.8 0-3 .8-3 2.2 0 3 6 1.5 6 4.6 0 1.4-1.2 2.2-3 2.2-1.6 0-2.7-.6-3.1-1.8M12 5.7v12.6'] },
  euro: { body: [disc(12, 12, 8.8)], detail: ['M15.7 8.7a4.3 4.3 0 1 0 0 6.6M7 12h5.5'] },
  pound: { body: [disc(12, 12, 8.8)], detail: ['M15 8.8c-.8-2.6-4.7-2.2-4.7 1v3.5c0 1.3-.4 2.2-1.3 3h6.5M8.3 12.3H13'] },
  percent: { body: [disc(7, 7, 2.7), disc(17, 17, 2.7)], line: ['M18.5 5l-13 14'] },
  // 五円玉
  coins: { body: ['M17.3 9.7a5.7 5.7 0 1 1-7.6 7.6', disc(9, 9, 5.7)], dot: [`${disc(9, 9, 2)}`] },
  calculator: { body: [box(5, 3, 14, 18, 2)], dot: [box(7.5, 5.7, 9, 3.7, 0.5), ...[12.5, 16.8].flatMap((y) => [8.7, 12, 15.3].map((x) => disc(x, y, 1.2)))] },
  barcode: { line: ['M4 5v14M12 5v14M20 5v14'], detail: ['M8 5v10.5M16 5v10.5'] },
  // 切符
  ticket: { body: ['M4.5 5.5h15A1.5 1.5 0 0 1 21 7v2.7a2.3 2.3 0 0 0 0 4.6V17a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17v-2.7a2.3 2.3 0 0 0 0-4.6V7a1.5 1.5 0 0 1 1.5-1.5z'], dot: [move(star, { scale: 0.42, dx: -1.7, dy: -0.2 })], detail: ['M16 8.5v1M16 14.5v1'] },
  // 紙芝居の黒板
  presentation: { body: [box(4, 5, 16, 10.5, 1)], line: ['M3 4.5h18', 'M12 15.5v2M8 20.7l4-3.2 4 3.2'], detail: ['M8 12l2.5-2.5 2 1.7L16 8'] },
  gauge: { body: ['M5.5 19.5a9 9 0 1 1 13 0z'], line: ['M12 14.5l3.5-5'], dot: [disc(12, 15, 1.7)], detail: ['M7 13h.01M8.5 9.3h.01'] },
  rocket: { body: ['M12 3c3.3 2.5 4.7 5.5 4.7 8.5L15.5 17h-7l-1.2-5.5C7.3 8.5 8.7 5.5 12 3z'], block: [poly(7, 12.5, 4, 15.5, 4, 19, 7.7, 17), poly(17, 12.5, 20, 15.5, 20, 19, 16.3, 17)], dot: [disc(12, 10, 1.7)], line: ['M12 20v1'] },
  scale: { line: ['M12 4v16M5.5 6.5h13M8 20.5h8', 'M6.5 6.5L4 13M6.5 6.5L9 13M17.5 6.5L15 13M17.5 6.5L20 13'], block: ['M3.5 13.5h6c-.3 1.7-1.3 2.7-3 2.7s-2.7-1-3-2.7z', 'M14.5 13.5h6c-.3 1.7-1.3 2.7-3 2.7s-2.7-1-3-2.7z'] },
  stamp: { body: ['M12 3.3c2.3 0 3.8 1.5 3.8 3.5 0 1.8-1.6 3-1.6 5.7H18a2 2 0 0 1 2 2v2H4v-2a2 2 0 0 1 2-2h3.8c0-2.7-1.6-3.9-1.6-5.7 0-2 1.5-3.5 3.8-3.5z'], line: ['M4 20.5h16'] },
  // 商店の日よけ
  store: { body: ['M5 11.5V20h14v-8.5'], block: ['M5.5 3.5h13L20.5 9c0 3-3.7 3.5-4.3.8-.7 2.7-3.5 2.7-4.2 0-.7 2.7-3.5 2.7-4.2 0C7.2 12.5 3.5 12 3.5 9z'], dot: [box(9.7, 14.5, 4.6, 5.5, 0.5)] },
  bank: { block: [poly(12, 3.5, 20.5, 8, 3.5, 8), box(3.7, 19, 16.6, 1.3)], line: ['M6.5 11.5v4.5M12 11.5v4.5M17.5 11.5v4.5'] },
  // 煙突のある町工場
  factory: { body: ['M3.5 20.5V10.5L9 13.7v-3.2l5.5 3.2H20.5v6.8z'], line: ['M17.5 13.5V7.5', 'M17.5 4c1-1.5 2 .5 3-1'], dot: [box(6, 16, 2.2, 2.2), box(11, 16, 2.2, 2.2), box(16, 16, 2.2, 2.2)] },
  // 学生帽
  'graduation-cap': { block: ['M6.5 14.5h11c1.5.8 2.7 2 3 3.5-2-.7-5-1-8.5-1s-6.5.3-8.5 1c.3-1.5 1.5-2.7 3-3.5z'], body: ['M4 9.5C4 6.5 7.5 5 12 5s8 1.5 8 4.5c0 1.7-1 2.7-2.5 3.5v1.5h-11V13C5 12.2 4 11.2 4 9.5z'], dot: [disc(12, 10.2, 1.8)] },
  // 大福帳
  book: { body: [box(4.5, 3, 15, 18, 2)], block: ['M6.5 3H8v18H6.5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z'], dot: [box(11, 6.5, 5.5, 4.5, 0.5)] },
  'book-open': { body: ['M12 6.7C9.8 5 7 4.3 3.5 4.5v13.7c3.5-.2 6.3.5 8.5 2.2 2.2-1.7 5-2.4 8.5-2.2V4.5C17 4.3 14.2 5 12 6.7z'], detail: ['M12 7v13M6.5 9c1 0 1.8.2 2.7.5M14.8 9.5c.9-.3 1.7-.5 2.7-.5'] },
  // 自然・天気
  flame: { body: ['M12.5 3c.5 4 6 5.7 6 11.2 0 4-2.7 6.6-6.5 6.6s-6.5-2.6-6.5-6.5c0-2.6 1.2-4.3 2.8-5.8.2 1.6.7 2.6 1.7 3.2C9.8 8.5 10.5 5.2 12.5 3z'], dot: ['M12.2 13.2c-1.6 1.3-2.5 2.4-2.5 3.7 0 1.4 1 2.3 2.3 2.3s2.3-.9 2.3-2.3c0-1.5-1.3-2.1-2.1-3.7z'] },
  zap: { block: [poly(14, 3, 5, 13.5, 11, 13.5, 9.5, 21, 19, 10.3, 13, 10.3)] },
  // 雨だれ
  droplet: { plate: [`M12 2.2c3.9 4 7 7.5 7 11.8 0 4.3-3 7.5-7 7.5s-7-3.2-7-7.5c0-4.3 3.1-7.8 7-11.8z${fan(12, 14.3, 3.1, 4.8, 190, 270)}`] },
  thermometer: { body: ['M9 5.7a3 3 0 0 1 6 0v7a4.7 4.7 0 1 1-6 0z'], line: ['M18.5 5h2M18.5 9h2'], dot: ['M11.1 8h1.8v6.2a2.5 2.5 0 1 1-1.8 0z'] },
  snowflake: { line: [...around('M12 12V3.5', 6), ...around('M9.8 5l2.2 2.2L14.2 5', 6)] },
  // こうもり傘
  umbrella: { block: ['M3.5 12.5a8.5 8.5 0 0 1 17 0c-1.7-1.5-3.3-1.5-4.8 0-1.3-1.5-3-1.5-3.7 0-.7-1.5-2.4-1.5-3.7 0-1.5-1.5-3.1-1.5-4.8 0z'], line: ['M12 4V3', 'M12 12.5V18c0 3-4.5 3-4.5 0'] },
  wind: { line: ['M3.5 8.5h9.7c3.3 0 3-5 .3-5-1.3 0-2 .6-2.3 1.6', 'M3.5 12.7H17c4.3 0 4 6 .5 6-1.4 0-2.3-.7-2.6-1.9', 'M3.5 17h7'] },
  'cloud-rain': { body: [sky], line: ['M8 18.5l-1 2.3M12.5 18.5l-1 2.3M17 18.5l-1 2.3'] },
  'cloud-snow': { body: [sky], block: [disc(7.5, 19, 0.5), disc(12, 20.3, 0.5), disc(16.5, 19, 0.5)] },
  'cloud-lightning': { body: [sky], block: [poly(13.5, 10.5, 9.5, 16, 12, 16, 10.5, 21, 15.5, 14.5, 12.7, 14.5)] },
  leaf: { body: ['M20 4C10.5 3.5 4 7.5 4 14c0 3.5 2.3 6 5.7 6C16.5 20 20.7 13.5 20 4z'], line: ['M3.5 21c1.3-2.5 3-4.7 5-6.5'], detail: ['M8.5 14.5l6-5.5'] },
  // 乗り物・暮らし
  // 丸っこい大衆車
  car: { body: ['M3 15.5c0-2 .8-3 2.5-3.5C6 7.5 8 5.5 12 5.5s6 2 6.5 6.5c1.7.5 2.5 1.5 2.5 3.5v1.5H3z'], plate: [disc(7, 17.7, 2.9), disc(17, 17.7, 2.9)], detail: ['M6 12h12M12 6v5.5'] },
  // ボンネットのない路線バス
  bus: { body: [box(4.5, 3.5, 15, 14.5, 2.5)], block: [box(7, 18.5, 1, 1.7), box(16, 18.5, 1, 1.7), box(4.5, 11.3, 15, 1.2)], dot: wheels(4, 15.3), detail: ['M12 4v7'] },
  // 路面電車
  train: { body: [box(5, 5.5, 14, 12, 2.5)], line: ['M8.5 3h7M12 3v2.5M8 18l-2 3M16 18l2 3'], detail: ['M5.5 12h13M12 6v6'], dot: [disc(8.5, 14.8, 1.2), disc(15.5, 14.8, 1.2)] },
  // プロペラ機
  plane: { block: ['M12 5c1 0 1.5.7 1.5 1.7V9l7 1.5v2.7l-7 .3-.5 4.5 2.5 1v1.5h-7V19l2.5-1-.5-4.5-7-.3v-2.7l7-1.5V6.7c0-1 .5-1.7 1.5-1.7z'], line: ['M8.5 3.7h7'] },
  // ポンポン船
  ship: { body: ['M3 14h18l-2 5a2 2 0 0 1-1.9 1.3H6.9A2 2 0 0 1 5 19z'], block: [box(12.5, 4, 3, 5)], line: ['M7 14V9.5h10.5V14'], detail: ['M10.5 12v1.5'] },
  bicycle: { body: [disc(6.5, 16, 3.5), disc(17.5, 16, 3.5)], line: ['M6.5 16l3.5-6.5h5l2.5 6.5M10 9.5l2.3 6.5L15 9.5 14.3 6H17M8.5 7h3'] },
  // 喫茶店のカップ
  coffee: { body: ['M4 9.5h13v3.5c0 3-2 5-5 5H9c-3 0-5-2-5-5z'], line: ['M17 10.7c4.5-1 4.5 5 -.7 4.5', 'M4 21h13', 'M8.5 6c-1-1 1-1.7 0-3M12.5 6c-1-1 1-1.7 0-3'] },
  utensils: { line: ['M4 3.5V7a3 3 0 0 0 6 0V3.5M7 3.5v17M17.5 14v6.5'], block: ['M17.5 3.5c1.8 1 3 3.2 3 5.7s-1.2 4.3-3 4.3-3-1.8-3-4.3 1.2-4.7 3-5.7z'] },
  'heart-pulse': { body: ['M12 20.5C6.5 16.5 3 13.2 3 9.2A4.9 4.9 0 0 1 12 6.5a4.9 4.9 0 0 1 9 2.7c0 4-3.5 7.3-9 11.3z'], detail: ['M6.5 11.8h2.7l1.8-2.6 2 4.8 1.5-2.2h3'] },
  pill: { body: [move(box(7.5, 3, 9, 18, 4.5), { deg: 45 })], block: [move('M7.5 12v4.5a4.5 4.5 0 0 0 9 0V12z', { deg: 45 })] },
  stethoscope: { line: ['M7.5 3.5H5v5.3c0 5.6 8.5 5.6 8.5 0V3.5H11', 'M9.25 13v2.5c0 6.7 9 6.7 9 .5v-2'], block: [disc(18.25, 11.5, 1.7)] },
};
