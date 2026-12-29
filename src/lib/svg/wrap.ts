const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const escapeXml = (text: string) => text.replace(/[&<>"]/g, (char) => ESCAPES[char]!);

/** 中身を、共通の属性を持つ `<svg>` で包む。`style` はルートに付ける CSS。 */
export function wrap(
  body: string,
  root: { width: number; height: number; viewBox: string; color: string; strokeWidth: number },
  title?: string,
  style = '',
): string {
  const a11y = title ? 'role="img"' : 'aria-hidden="true"';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${root.width}" height="${root.height}" viewBox="${root.viewBox}"` +
    ` fill="none" stroke="${escapeXml(root.color)}" stroke-width="${root.strokeWidth}"` +
    ` stroke-linecap="round" stroke-linejoin="round" ${a11y}${style && ` style="${escapeXml(style)}"`}>` +
    `${title ? `<title>${escapeXml(title)}</title>` : ''}${body}</svg>`
  );
}
