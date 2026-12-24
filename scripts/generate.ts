/**
 * `src/assets/` のマスター SVG から、持ち出し用モジュール `src/lib/` を生成する。
 * 生成するのはデータ部分だけで、描画ロジック（render.ts / create.tsx など）は手書き。
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { innerMarkup, listNames, readSource, splitLayers } from './source.ts';

const LIB = join(import.meta.dirname, '../src/lib');
const HEADER = '// このファイルは `npm run generate` で自動生成されます。直接編集しないでください。\n';

const pascal = (name: string) =>
  name.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase());

const toJsx = (markup: string) =>
  markup.replace(/ ([a-z]+(?:-[a-z]+)+)="/g, (whole, attr: string) =>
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

  return {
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
