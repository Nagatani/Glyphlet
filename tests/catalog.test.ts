import { describe, expect, it } from 'vitest';
import { iconCatalog } from '../src/assets/catalog';
import { formatSvg, resolveColors, svgToDataUrl, svgToJsx } from '../src/catalog/export';
import { createSearch, normalize } from '../src/catalog/search';
import { renderIcon, renderIllustration } from '../src/lib/svg';
import { renderAnimation } from '../src/lib/svg/animations';
import { parseSvg, structureOf } from './xml';

const search = createSearch(iconCatalog, (icon) => [icon.name, icon.label, ...icon.tags]);
const names = (query: string) => search(query).map((icon) => icon.name);

describe('検索', () => {
  it.each([
    ['削除', 'trash'],
    ['delete', 'trash'],
    ['DELETE', 'trash'],
    ['ｃａｒｔ', 'cart'],
    ['だうんろーど', 'download'],
    ['ダークモード', 'moon'],
    ['ごみ箱', 'trash'],
  ])('「%s」で %s が見つかる', (query, name) => {
    expect(names(query)).toContain(name);
  });

  it('複数の語は AND で絞り込む', () => {
    expect(names('通知 ミュート')).toEqual(['bell-off']);
    expect(names('通知　ミュート')).toEqual(['bell-off']);
  });

  it('空なら全件、該当なしなら 0 件', () => {
    expect(names('  ')).toHaveLength(iconCatalog.length);
    expect(names('存在しない言葉')).toEqual([]);
  });

  it('かなと全角を正規化する', () => {
    expect(normalize('カートＡ')).toBe('かーとa');
  });
});

describe('書き出し', () => {
  const icon = renderIcon('mail', { variant: 'duotone' });

  it('整形しても構造が変わらず、入れ子が字下げされる', () => {
    const formatted = formatSvg(icon);
    expect(structureOf(parseSvg(formatted))).toEqual(structureOf(parseSvg(icon)));
    expect(formatted).toMatch(/\n {2}<g data-layer[^\n]*\n {4}<rect[^\n]*\n {2}<\/g>\n {2}<rect/);
    expect(formatted.endsWith('\n</svg>')).toBe(true);
  });

  it('JSX では属性名を変換し、data- と aria- は残す', () => {
    const jsx = svgToJsx(icon);
    expect(jsx).toContain('strokeLinecap="round"');
    expect(jsx).toContain('strokeWidth="2"');
    expect(jsx).toContain('aria-hidden="true"');
    expect(jsx).toContain('data-layer="tone"');
    expect(jsx).not.toMatch(/ stroke-/);
  });

  it('単独画像では継承色と CSS 変数が残らない', () => {
    const svg = resolveColors(renderIllustration('security'), '#16211C');
    expect(svg).not.toMatch(/currentColor|var\(/);
    expect(svg).toContain('fill="#F2643D"');
    parseSvg(svg);
  });

  it('アニメーションは、JSX でも単独画像でも動く形で書き出す', () => {
    const svg = renderAnimation('loader-ring');
    const jsx = svgToJsx(svg);
    expect(jsx).toMatch(/<style>\{`[^`]+`\}<\/style>/);
    expect(jsx).toContain('className="gl-loader-ring-arc"');
    const image = resolveColors(renderAnimation('uploading'), '#16211C');
    expect(image).not.toMatch(/currentColor|var\(--accent/);
    expect(image).toContain('var(--gl-speed, 1)');
    parseSvg(image);
  });

  it('Data URL から元の SVG に戻せる', () => {
    const url = svgToDataUrl(icon);
    expect(url).toMatch(/^data:image\/svg\+xml,[^#"<>\s]+$/);
    expect(decodeURIComponent(url.slice(url.indexOf(',') + 1))).toBe(icon);
  });
});
