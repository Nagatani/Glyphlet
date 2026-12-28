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
};
