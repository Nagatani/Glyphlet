/** コピー・ダウンロード用の変換処理。 */

/** タグごとに改行し、貼り付けた先で読みやすくする。 */
export function formatSvg(svg: string): string {
  let depth = 0;
  return svg
    .replace(/></g, '>\n<')
    .split('\n')
    .map((line) => {
      if (line.startsWith('</')) depth--;
      const indented = '  '.repeat(depth) + line;
      if (/^<[^/]/.test(line) && !line.endsWith('/>') && !line.includes('</')) depth++;
      return indented;
    })
    .join('\n');
}

export function svgToJsx(svg: string): string {
  return formatSvg(svg)
    // CSS の波かっこが JSX の式と解釈されないよう、文字列で包む
    .replace(/<style>([^<]*)<\/style>/g, (_, css: string) => `<style>{\`${css}\`}</style>`)
    .replaceAll(' class="', ' className="')
    .replace(/ ([a-z]+(?:-[a-z]+)+)="/g, (whole, name: string) =>
    /^(data|aria)-/.test(name)
      ? whole
      : ` ${name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())}="`,
  );
}

/**
 * ページの外で単独で使う画像向けに、継承される色を実際の色へ置き換える。
 * `<img>` や画像編集ソフトでは `currentColor` や CSS 変数を引き継げないため。
 */
export function resolveColors(svg: string, color: string): string {
  return svg
    // `--gl-` は SVG の中だけで使う、速さと再生の変数。単独の画像でも働くので残す
    .replace(/var\(--(?!gl-)[\w-]+,\s*([^)]+)\)/g, '$1')
    .replace(/currentColor/g, () => color);
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export async function svgToPng(svg: string, width: number, height: number): Promise<Blob> {
  const image = new Image();
  image.src = svgToDataUrl(svg.replace(/width="[^"]*" height="[^"]*"/, `width="${width}" height="${height}"`));
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')!.drawImage(image, 0, 0, width, height);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG に変換できません'))));
  });
}

export function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
