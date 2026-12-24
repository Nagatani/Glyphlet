/** ライブラリが生成した SVG 文字列をそのまま表示する。コピーされる内容と表示を必ず一致させるため。 */
export function Svg({ markup, className }: { markup: string; className?: string }) {
  return <span className={className ?? 'svg'} dangerouslySetInnerHTML={{ __html: markup }} />;
}
