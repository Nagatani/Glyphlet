/**
 * `src/assets/` のマスター SVG から、持ち出し用モジュール `src/lib/` を生成する。
 * 生成するのはデータ部分だけで、描画ロジック（render.ts / create.tsx など）は手書き。
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { restyle, SET_NAMES } from './sets.ts';
import { innerMarkup, listNames, readSource, splitAnimation, splitLayers } from './source.ts';

const LIB = join(import.meta.dirname, '../src/lib');
const HEADER = '// このファイルは `npm run generate` で自動生成されます。直接編集しないでください。\n';

const pascal = (name: string) =>
  name.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase());

const toJsx = (markup: string) =>
  markup.replaceAll(' class="', ' className="').replace(/ ([a-z]+(?:-[a-z]+)+)="/g, (whole, attr: string) =>
    attr.startsWith('data-') || attr.startsWith('aria-')
      ? whole
      : ` ${attr.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())}="`,
  );

/** 出力先の相対パス → 内容 */
export function generate(): Record<string, string> {
  const icons = listNames('icons').map((name) => ({
    name,
    ...splitLayers(readSource('icons', name)),
  }));
  const illustrations = listNames('illustrations').map((name) => ({
    name,
    body: innerMarkup(readSource('illustrations', name)),
  }));

  const animations = listNames('animations').map((name) => ({
    name,
    ...splitAnimation(readSource('animations', name)),
  }));

  const sets = SET_NAMES.flatMap((set) => {
    const bodies = icons.map(({ name, tone, line }) => ({ name, body: restyle(set, name, { tone, line }) }));
    return [
      [
        `svg/sets/${set}.ts`,
        `${HEADER}
/** ${pascal(set)} セットの中身。 */
export const ${set}Icons = {
${bodies.map(({ name, body }) => `  '${name}':\n    '${body}',`).join('\n')}
} as const;
`,
      ],
      [
        `react/sets/${set}.tsx`,
        `${HEADER}import { createSetIcon } from './create';

${bodies
  .map(
    ({ name, body }) =>
      `export const ${pascal(name)}Icon = /*#__PURE__*/ createSetIcon(\n  '${pascal(name)}Icon',\n  '${set}',\n  <>${toJsx(body)}</>,\n);`,
  )
  .join('\n\n')}
`,
      ],
    ];
  });

  return {
    ...Object.fromEntries(sets),
    'react/switchable.tsx': `${HEADER}/** すべての描き方を 1 つの部品で切り替えられる版。データ量は約 10 倍になるので、切り替えないなら sets/ を直接使う。 */
import * as base from './icons';
${SET_NAMES.map((set) => `import * as ${set} from './sets/${set}';`).join('\n')}
import { createSwitchableIcon } from './sets/create';

${icons
  .map(({ name }) => {
    const id = `${pascal(name)}Icon`;
    return `export const ${id} = /*#__PURE__*/ createSwitchableIcon('${id}', {\n  base: base.${id},\n${SET_NAMES.map((set) => `  ${set}: ${set}.${id},\n`).join('')}});`;
  })
  .join('\n\n')}
`,
    'svg/icons.ts': `${HEADER}
/** 各アイコンの中身。\`tone\` は Duotone の淡い塗り、\`line\` は線画。 */
export const iconParts = {
${icons.map(({ name, tone, line }) => `  '${name}': {\n    tone: '${tone}',\n    line: '${line}',\n  },`).join('\n')}
} as const;

export type IconName = keyof typeof iconParts;
`,
    'svg/illustrations.ts': `${HEADER}
/** 各イラストの中身。 */
export const illustrationParts = {
${illustrations.map(({ name, body }) => `  '${name}':\n    '${body}',`).join('\n')}
} as const;

export type IllustrationName = keyof typeof illustrationParts;
`,
    'svg/animations/data.ts': `${HEADER}
/** 各アニメーションの大きさ・CSS・図形。 */
export const animationParts = {
${animations
  .map(
    ({ name, width, height, strokeWidth, css, body }) =>
      `  '${name}': {\n    width: ${width},\n    height: ${height},\n    strokeWidth: ${strokeWidth},\n    css: '${css}',\n    body: '${body}',\n  },`,
  )
  .join('\n')}
} as const;

export type AnimationName = keyof typeof animationParts;
`,
    'react/animations.tsx': `${HEADER}import { createAnimation } from './create-animation';

${animations
  .map(
    ({ name, width, height, strokeWidth, css, body }) =>
      `export const ${pascal(name)}Animation = /*#__PURE__*/ createAnimation(\n  '${pascal(name)}Animation',\n  { width: ${width}, height: ${height}, strokeWidth: ${strokeWidth} },\n  '${css}',\n  <>${toJsx(body)}</>,\n);`,
  )
  .join('\n\n')}
`,
    'react/icons.tsx': `${HEADER}import { createIcon } from './create';

${icons
  .map(
    ({ name, tone, line }) =>
      `export const ${pascal(name)}Icon = /*#__PURE__*/ createIcon(\n  '${pascal(name)}Icon',\n  ${toJsx(tone)},\n  <>${toJsx(line)}</>,\n);`,
  )
  .join('\n\n')}
`,
    'react/illustrations.tsx': `${HEADER}import { createIllustration } from './create';

${illustrations
  .map(
    ({ name, body }) =>
      `export const ${pascal(name)}Illustration = /*#__PURE__*/ createIllustration(\n  '${pascal(name)}Illustration',\n  <>${toJsx(body)}</>,\n);`,
  )
  .join('\n\n')}
`,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const files = generate();
  for (const [path, content] of Object.entries(files)) writeFileSync(join(LIB, path), content);
  console.log(`src/lib に ${Object.keys(files).length} ファイルを生成しました`);
}
