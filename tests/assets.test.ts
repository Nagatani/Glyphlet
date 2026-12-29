import { describe, expect, it } from 'vitest';
import { boundsOf, strokeLength } from '../scripts/geometry';
import { listNames, readSource, shapesIn, splitLayers, type AssetKind } from '../scripts/source';
import { categories, iconCatalog, illustrationCatalog } from '../src/assets/catalog';
import { attributesOf, descendants, parseSvg as parse } from './xml';

const ROOT_ATTRS = {
  xmlns: 'http://www.w3.org/2000/svg',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  'aria-hidden': 'true',
};
const ALLOWED_TAGS = new Set(['g', 'path', 'circle', 'rect', 'ellipse']);
const FORBIDDEN_ATTRS = ['transform', 'style', 'class', 'id', 'href'];
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function checkCommonRules(kind: AssetKind, name: string) {
  const svg = readSource(kind, name);
  const elements = descendants(parse(svg));
  expect(elements.length).toBeGreaterThan(0);
  for (const element of elements) {
    expect(ALLOWED_TAGS).toContain(element.localName);
    for (const attr of FORBIDDEN_ATTRS) expect(element.hasAttribute(attr)).toBe(false);
  }
  for (const { attrs } of shapesIn(svg)) {
    expect(JSON.stringify(attrs), '小数は第 2 位まで').not.toMatch(/\.\d{3,}/);
    expect(attrs.d ?? '', '自由曲線は C / S だけを使う').not.toMatch(/q/i);
  }
}

describe('収録数', () => {
  it.each([
    ['navigation', 35],
    ['action', 40],
    ['editor', 15],
    ['communication', 28],
    ['media', 24],
    ['file', 40],
    ['status', 40],
    ['business', 30],
    ['place', 18],
    ['nature', 11],
  ])('%s は %i 個以上', (category, minimum) => {
    expect(iconCatalog.filter((icon) => icon.category === category).length).toBeGreaterThanOrEqual(
      minimum,
    );
  });

  it('カテゴリはすべて使われている', () => {
    expect(new Set(iconCatalog.map((icon) => icon.category)).size).toBe(categories.length);
  });

  it('カタログとファイルが 1 対 1 で対応する', () => {
    expect(iconCatalog.map((icon) => icon.name).sort()).toEqual(listNames('icons'));
    expect(illustrationCatalog.map((item) => item.name).sort()).toEqual(listNames('illustrations'));
    expect(illustrationCatalog).toHaveLength(10);
  });

  it('日本語名とタグが揃っている', () => {
    for (const { name, label, tags } of iconCatalog) {
      expect(label, name).not.toBe('');
      expect(tags.length, name).toBeGreaterThanOrEqual(2);
      expect(tags.every(Boolean), name).toBe(true);
    }
  });
});

describe.each(listNames('icons'))('アイコン %s', (name) => {
  const svg = readSource('icons', name);

  it('命名規則とルート属性が正しい', () => {
    expect(name).toMatch(NAME);
    expect(attributesOf(parse(svg))).toEqual({
      ...ROOT_ATTRS,
      width: '24',
      height: '24',
      viewBox: '0 0 24 24',
      'stroke-width': '2',
    });
  });

  it('使える要素・属性・精度だけで構成されている', () => {
    checkCommonRules('icons', name);
    const { tone, line } = splitLayers(svg);
    expect(tone).toMatch(
      /^<g data-layer="tone" fill="currentColor" stroke="none" opacity="0\.2">/,
    );
    expect(line).not.toMatch(/fill|stroke|opacity|<g/);
  });

  it('両レイヤーが 2px の余白の内側に収まる', () => {
    const { tone, line } = splitLayers(svg);
    for (const layer of [tone, line]) {
      const bounds = boundsOf(shapesIn(layer));
      // 0.05 は円弧の接続点を丸めたことによる誤差の許容
      expect(bounds.minX).toBeGreaterThanOrEqual(2.95);
      expect(bounds.minY).toBeGreaterThanOrEqual(2.95);
      expect(bounds.maxX).toBeLessThanOrEqual(21.05);
      expect(bounds.maxY).toBeLessThanOrEqual(21.05);
    }
  });

  it('線の密度が範囲内で、重心が大きくずれていない', () => {
    const shapes = shapesIn(splitLayers(svg).line);
    const length = strokeLength(shapes);
    expect(length).toBeGreaterThanOrEqual(13.9);
    expect(length).toBeLessThanOrEqual(115);
    const { minX, minY, maxX, maxY } = boundsOf(shapes);
    expect(Math.abs((minX + maxX) / 2 - 12)).toBeLessThanOrEqual(2);
    expect(Math.abs((minY + maxY) / 2 - 12)).toBeLessThanOrEqual(1);
  });
});

describe.each(listNames('illustrations'))('イラスト %s', (name) => {
  const svg = readSource('illustrations', name);

  it('命名規則とルート属性が正しい', () => {
    expect(name).toMatch(NAME);
    expect(attributesOf(parse(svg))).toEqual({
      ...ROOT_ATTRS,
      width: '320',
      height: '240',
      viewBox: '0 0 320 240',
      'stroke-width': '3',
    });
  });

  it('色は currentColor とアクセントだけを使う', () => {
    checkCommonRules('illustrations', name);
    const allowed = [
      'none',
      'currentColor',
      'var(--accent, #F2643D)',
      'var(--on-accent, #FFFFFF)',
    ];
    const root = parse(svg);
    for (const element of [root, ...descendants(root)]) {
      for (const attr of ['fill', 'stroke']) {
        const value = element.getAttribute(attr);
        if (value !== null) expect(allowed).toContain(value);
      }
    }
    expect(svg).toContain('var(--accent, #F2643D)');
  });

  it('線幅を含めて安全領域に収まり、左右の釣り合いが取れている', () => {
    const { minX, minY, maxX, maxY } = boundsOf(shapesIn(svg));
    const half = 1.5;
    expect(minX - half).toBeGreaterThanOrEqual(8);
    expect(minY - half).toBeGreaterThanOrEqual(8);
    expect(maxX + half).toBeLessThanOrEqual(312);
    expect(maxY + half).toBeLessThanOrEqual(232);
    expect(Math.abs((minX + maxX) / 2 - 160)).toBeLessThanOrEqual(12);
  });
});
