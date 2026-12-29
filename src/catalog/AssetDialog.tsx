import { useState } from 'react';
import { CodeIcon, CopyIcon, DownloadIcon, ImageIcon, LinkIcon } from '../lib/react';
import {
  renderIllustration,
  type IconName,
  type IllustrationName,
} from '../lib/svg';
import { renderAnimation, type AnimationName } from '../lib/svg/animations';
import { renderStyledIcon } from '../lib/svg/sets';
import { Dialog, useStatus } from './Dialog';
import { download, formatSvg, resolveColors, svgToDataUrl, svgToJsx, svgToPng } from './export';
import { DEFAULT_ACCENT, hasStroke, INK, isSet, type Settings } from './settings';
import { Svg } from './Svg';
import { UsagePreview } from './UsagePreview';

export type Selection =
  | { kind: 'icon'; name: IconName; label: string; tags: string[] }
  | { kind: 'illustration'; name: IllustrationName; label: string; description: string }
  | { kind: 'animation'; name: AnimationName; label: string; description: string };

interface Props {
  selection: Selection;
  settings: Settings;
  onClose: () => void;
}

const PNG_SCALES = [1, 2, 4, 8];

const pascal = (name: string) =>
  name.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase());

function describe(selection: Selection, settings: Settings) {
  const { size, strokeWidth, variant, accent } = settings;
  const color = settings.color || 'currentColor';
  const colorProp = settings.color ? ` color="${settings.color}"` : '';
  if (selection.kind === 'icon') {
    const options = { strokeWidth, color, variant };
    return {
      width: size,
      height: size,
      svg: renderStyledIcon(selection.name, { ...options, size }),
      preview: renderStyledIcon(selection.name, { ...options, size: 240 }),
      usage:
        `<${pascal(selection.name)}Icon size={${size}}${hasStroke(variant) ? ` strokeWidth={${strokeWidth}}` : ''}` +
        `${variant === 'duotone' ? ' variant="duotone"' : ''}${colorProp} />`,
      source: isSet(variant) ? `sets/${variant}` : undefined,
    };
  }
  const customAccent = accent === DEFAULT_ACCENT ? undefined : accent;
  const accentProp = customAccent ? ` accent="${customAccent}"` : '';
  if (selection.kind === 'animation') {
    const svg = renderAnimation(selection.name, { color, accent: customAccent });
    return {
      width: 0,
      height: 0,
      svg,
      preview: svg,
      usage: `<${pascal(selection.name)}Animation${accentProp}${colorProp} />`,
      source: 'animations',
    };
  }
  const svg = renderIllustration(selection.name, { color, accent: customAccent });
  return {
    width: 320,
    height: 240,
    svg,
    preview: svg,
    usage: `<${pascal(selection.name)}Illustration${customAccent ? ` accent="${accent}"` : ''}${colorProp} />`,
    source: undefined,
  };
}

export function AssetDialog({ selection, settings, onClose }: Props) {
  const { run, copy, view } = useStatus();
  const [scale, setScale] = useState(4);
  const { width, height, svg, preview, usage, source } = describe(selection, settings);
  const standalone = resolveColors(svg, settings.color || INK[settings.theme]);

  return (
    <Dialog title={selection.label} name={selection.name} onClose={onClose}>
      <div className={`dialog-main ${selection.kind === 'icon' ? 'is-icon' : 'is-illustration'}${selection.kind === 'animation' ? ' is-animation' : ''}`}>
        <Svg className="blueprint" markup={preview} />
        <div className="actions">
          <button type="button" className="action is-primary" onClick={() => copy(formatSvg(svg), 'SVG コード')}>
            <CopyIcon size={18} /> SVG コードをコピー
          </button>
          <button type="button" className="action" onClick={() => copy(svgToJsx(svg), 'React JSX ')}>
            <CodeIcon size={18} /> React JSX をコピー
          </button>
          <button type="button" className="action" onClick={() => copy(svgToDataUrl(standalone), 'Data URL ')}>
            <LinkIcon size={18} /> Data URL をコピー
          </button>
          <button
            type="button"
            className="action"
            onClick={() =>
              run(
                () =>
                  download(
                    new Blob([`${formatSvg(selection.kind === 'icon' ? svg : standalone)}\n`], { type: 'image/svg+xml' }),
                    `${selection.name}.svg`,
                  ),
                'SVG を保存しました',
                'SVG を保存できませんでした',
              )
            }
          >
            <DownloadIcon size={18} /> SVG をダウンロード
          </button>
          {/* 動きは PNG に残せないため、書き出しは SVG だけにする */}
          {selection.kind !== 'animation' && <div className="png-row">
            <button
              type="button"
              className="action"
              onClick={() =>
                run(
                  async () =>
                    download(
                      await svgToPng(standalone, width * scale, height * scale),
                      `${selection.name}-${width * scale}.png`,
                    ),
                  'PNG を保存しました',
                  'PNG に変換できませんでした',
                )
              }
            >
              <ImageIcon size={18} /> PNG をダウンロード
            </button>
            <select
              aria-label="PNG の大きさ"
              value={scale}
              onChange={(event) => setScale(Number(event.target.value))}
            >
              {PNG_SCALES.map((value) => (
                <option key={value} value={value}>
                  {width * value}×{height * value}
                </option>
              ))}
            </select>
          </div>}
          {view}
        </div>
      </div>

      <div className="snippet">
        <span>React コンポーネント{source && `（glyphlet/react/${source}）`}</span>
        <code>{usage}</code>
        <button type="button" className="icon-button" aria-label="コンポーネントの使用例をコピー" onClick={() => copy(usage, '使用例')}>
          <CopyIcon size={16} />
        </button>
      </div>

      {selection.kind === 'icon' ? (
        <>
          <UsagePreview name={selection.name} label={selection.label} settings={settings} />
          <p className="tags">タグ: {selection.tags.join('、')}</p>
        </>
      ) : (
        <p className="tags">用途: {selection.description}</p>
      )}
    </Dialog>
  );
}
