import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { generate } from '../scripts/generate';
import * as reactLib from '../src/lib/react';
import {
  duotoneIcons,
  illustrations,
  outlineIcons,
  renderIcon,
  renderIllustration,
  type IconName,
  type IllustrationName,
} from '../src/lib/svg';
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
