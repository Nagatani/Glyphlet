import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { generate } from '../scripts/generate';
import { boundsOf } from '../scripts/geometry';
import { shapesIn } from '../scripts/source';
import * as reactLib from '../src/lib/react';
import * as switchable from '../src/lib/react/switchable';
import {
  duotoneIcons,
  illustrations,
  outlineIcons,
  renderIcon,
  renderIllustration,
  type IconName,
  type IllustrationName,
} from '../src/lib/svg';
import { animationNames, renderAnimation } from '../src/lib/svg/animations';
import { cyberpunkArt } from '../src/assets/sets/cyberpunk';
import { showaArt } from '../src/assets/sets/showa';
import { waArt } from '../src/assets/sets/wa';
import { modernArt } from '../src/assets/sets/modern';
import { retroArt } from '../src/assets/sets/retro';
import { iconSets, renderStyledIcon, SET_SIZE, SET_STROKE, type SetName } from '../src/lib/svg/sets';
import { descendants, parseSvg as parse, structureOf } from './xml';

const pascal = (name: string) => name.replace(/(?:^|-)(\w)/g, (_, c: string) => c.toUpperCase());
const components = reactLib as unknown as Record<string, typeof reactLib.CopyIcon>;

it('生成物がマスター SVG と一致している（ずれていたら npm run generate）', () => {
  for (const [path, content] of Object.entries(generate())) {
    expect(readFileSync(join(import.meta.dirname, '../src/lib', path), 'utf8'), path).toBe(content);
  }
});

describe('React 版と SVG 文字列版の一致', () => {
  it.each(Object.keys(outlineIcons) as IconName[])('%s', (name) => {
    const Icon = components[`${pascal(name)}Icon`]!;
    for (const variant of ['outline', 'duotone'] as const) {
      const fromReact = parse(renderToStaticMarkup(createElement(Icon, { variant })));
      const fromString = parse((variant === 'outline' ? outlineIcons : duotoneIcons)[name]);
      expect(structureOf(fromReact)).toEqual(structureOf(fromString));
      expect(structureOf(fromReact)).not.toEqual([]);
      expect(fromReact.getAttribute('viewBox')).toBe('0 0 24 24');
      expect(fromReact.getAttribute('aria-hidden')).toBe('true');
      const tones = descendants(fromReact).filter((el) => el.getAttribute('data-layer') === 'tone');
      expect(tones).toHaveLength(variant === 'duotone' ? 1 : 0);
    }
  });

  it.each(Object.keys(illustrations) as IllustrationName[])('%s', (name) => {
    const Illustration = components[`${pascal(name)}Illustration`]!;
    const fromReact = parse(renderToStaticMarkup(createElement(Illustration)));
    expect(structureOf(fromReact)).toEqual(structureOf(parse(illustrations[name])));
  });
});

describe.each(Object.keys(iconSets) as SetName[])('%s セット', (set) => {
  const names = Object.keys(outlineIcons) as IconName[];

  it('すべてのアイコンがそろい、互いに違う形をしている', () => {
    expect(Object.keys(iconSets[set])).toEqual(names);
    expect(new Set(Object.values(iconSets[set])).size).toBe(names.length);
  });

  it('React 版と SVG 文字列版が一致し、色は currentColor だけを使う', () => {
    for (const name of names) {
      const Icon = (switchable as Record<string, typeof switchable.CopyIcon>)[`${pascal(name)}Icon`]!;
      const fromReact = parse(renderToStaticMarkup(createElement(Icon, { variant: set })));
      const fromString = parse(renderStyledIcon(name, { variant: set }));
      expect(structureOf(fromReact), name).toEqual(structureOf(fromString));
      for (const attr of ['fill', 'fill-rule', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'viewBox']) {
        expect(fromReact.getAttribute(attr), `${name} ${attr}`).toBe(fromString.getAttribute(attr) || null);
      }
      expect(fromReact.getAttribute('aria-hidden')).toBe('true');
      expect(iconSets[set][name]).not.toMatch(/#[0-9a-f]{3}|NaN|undefined|\bid=/i);
    }
  });

  it('枠からはみ出さない', () => {
    for (const name of names) {
      const { minX, minY, maxX, maxY } = boundsOf(shapesIn(iconSets[set][name]));
      expect(Math.min(minX, minY), name).toBeGreaterThanOrEqual(0.5);
      expect(Math.max(maxX, maxY), name).toBeLessThanOrEqual(23.5);
    }
  });
});

describe('セットごとの描き方', () => {
  const all = (set: SetName) => Object.entries(iconSets[set]);
  const paths = (body: string) => [...body.matchAll(/ d="([^"]+)"/g)].map((match) => match[1]!);

  it('retro は 16×16 のマス目からずれず、標準の大きさで 1 ドットが整数の画素になる', () => {
    for (const [name, body] of all('retro')) {
      for (const d of paths(body)) {
        expect(d, name).toMatch(/^[Mhvz\d. -]+$/);
        for (const [value] of d.matchAll(/-?\d*\.?\d+/g)) expect(Number(value) % 1.5, `${name} ${value}`).toBeCloseTo(0);
      }
    }
    expect(SET_SIZE.retro % 16).toBe(0);
    expect(renderStyledIcon('trash', { variant: 'retro' })).toContain('width="32" height="32"');
  });

  it('cyberpunk は直線だけでできている', () => {
    for (const [name, body] of all('cyberpunk')) for (const d of paths(body)) expect(d, name).not.toMatch(/[acqst]/i);
  });

  it('wa は線を使わず、塗りだけでできている', () => {
    for (const [name] of all('wa')) expect(renderStyledIcon(name as IconName, { variant: 'wa', strokeWidth: 3 }), name).not.toContain('stroke');
  });

  it('showa は、影をいちばん下に 1 枚だけ重ね、線と影の端まで枠に収まる', () => {
    for (const [name, body] of all('showa')) {
      expect(body, name).toMatch(/^<g opacity="\.3">(?:<path[^>]*>)+<\/g><path/);
      const { minX, minY, maxX, maxY } = boundsOf(shapesIn(body));
      const half = SET_STROKE.showa / 2;
      expect(Math.min(minX, minY) - half, name).toBeGreaterThanOrEqual(0);
      expect(Math.max(maxX, maxY) + half, name).toBeLessThanOrEqual(24);
    }
  });

  it('organic 以外は、基本のアイコンの線を使い回さない', () => {
    // 記号は、だれが描いても同じ線になるものだけを例外にする
    const universal = ['minus', 'plus', 'x'];
    for (const set of ['modern', 'retro', 'cyberpunk', 'wa', 'showa'] as const) {
      for (const [name, body] of all(set)) {
        if (universal.includes(name)) continue;
        expect(paths(body), `${set} ${name}`).not.toContain(paths(outlineIcons[name as IconName]).join(''));
      }
    }
  });

  it('専用の原画は、アイコンの一覧と過不足なく対応する', () => {
    const names = Object.keys(outlineIcons).sort();
    for (const art of [modernArt, retroArt, cyberpunkArt, waArt, showaArt]) expect(Object.keys(art).sort()).toEqual(names);
  });
});

it('renderStyledIcon は、色・題名・従来の 2 つの描き方にも対応する', () => {
  const svg = renderStyledIcon('trash', { variant: 'modern', color: '#123456', title: '<削除>' });
  expect(svg).not.toContain('currentColor');
  expect(parse(svg).getAttribute('role')).toBe('img');
  expect(renderStyledIcon('trash')).toBe(outlineIcons.trash);
  expect(renderStyledIcon('trash', { variant: 'duotone' })).toBe(duotoneIcons.trash);
});

describe('アニメーション', () => {
  const Component = (name: string) =>
    (reactLib as unknown as Record<string, typeof reactLib.LoaderRingAnimation>)[`${pascal(name)}Animation`]!;

  it.each(animationNames)('React 版と SVG 文字列版の一致: %s', (name) => {
    for (const options of [{}, { speed: 2, paused: true, value: 40 }]) {
      const fromReact = parse(renderToStaticMarkup(createElement(Component(name), options)));
      const fromString = parse(renderAnimation(name, options));
      expect(structureOf(fromReact)).toEqual(structureOf(fromString));
      expect(fromReact.getElementsByTagName('style')[0]?.textContent).toBe(fromString.getElementsByTagName('style')[0]?.textContent);
      for (const attr of ['width', 'height', 'viewBox', 'stroke-width', 'style', 'aria-hidden']) {
        expect(fromReact.getAttribute(attr), attr).toBe(fromString.getAttribute(attr));
      }
    }
  });

  it('大きさ・色・速さ・題名を指定できる', () => {
    const svg = renderAnimation('uploading', { width: 160, color: '#123456', accent: '#00AA88', speed: 0.5, title: '送信中' });
    const root = parse(svg);
    expect([root.getAttribute('width'), root.getAttribute('height')]).toEqual(['160', '120']);
    expect(root.getAttribute('style')).toBe('--gl-speed:0.5');
    expect(root.getAttribute('role')).toBe('img');
    expect(svg).toContain('#00AA88');
    expect(svg).not.toMatch(/currentColor|var\(--accent/);
    const html = renderToStaticMarkup(createElement(reactLib.LoaderRingAnimation, { size: 96, accent: '#00AA88', title: '読み込み中' }));
    expect(html).toContain('width="96" height="96"');
    expect(html).toContain('--accent:#00AA88');
    expect(html).toContain('<title>読み込み中</title>');
  });
});

describe('描画オプション', () => {
  it('サイズ・線幅・色を反映する', () => {
    const svg = renderIcon('copy', {
      size: 48,
      strokeWidth: 1.5,
      color: '#123456',
      variant: 'duotone',
    });
    const root = parse(svg);
    expect(root.getAttribute('width')).toBe('48');
    expect(root.getAttribute('stroke-width')).toBe('1.5');
    expect(root.getAttribute('stroke')).toBe('#123456');
    expect(svg).not.toContain('currentColor');
  });

  it('title を渡すと読み上げ対象になり、特殊文字をエスケープする', () => {
    const root = parse(renderIcon('copy', { title: '<A & B>' }));
    expect(root.getAttribute('role')).toBe('img');
    expect(root.hasAttribute('aria-hidden')).toBe(false);
    expect(root.getElementsByTagName('title')[0]?.textContent).toBe('<A & B>');
    const html = renderToStaticMarkup(createElement(reactLib.CopyIcon, { title: 'コピー' }));
    expect(html).toContain('role="img"');
    expect(html).toContain('<title>コピー</title>');
    expect(html).not.toContain('aria-hidden');
  });

  it('イラストのアクセント色を差し替えられる', () => {
    const svg = renderIllustration('error', { accent: '#00AA88' });
    expect(svg).toContain('#00AA88');
    expect(svg).not.toContain('var(--accent,');
    const html = renderToStaticMarkup(
      createElement(reactLib.ErrorIllustration, { accent: '#00AA88' }),
    );
    expect(html).toContain('--accent:#00AA88');
  });
});
