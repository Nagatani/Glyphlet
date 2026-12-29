import { useEffect, useRef, useState } from 'react';
import { CodeIcon, CopyIcon, DownloadIcon, ImageIcon, LinkIcon, XIcon } from '../lib/react';
import {
  renderIllustration,
  type IconName,
  type IllustrationName,
} from '../lib/svg';
import { renderAnimation, type AnimationName } from '../lib/svg/animations';
import { renderStyledIcon } from '../lib/svg/sets';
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
  const ref = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState({ message: '', failed: false });
  const [scale, setScale] = useState(4);
  const { width, height, svg, preview, usage, source } = describe(selection, settings);
  const standalone = resolveColors(svg, settings.color || INK[settings.theme]);

  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    if (!status.message) return;
    const timer = setTimeout(() => setStatus({ message: '', failed: false }), 3000);
    return () => clearTimeout(timer);
  }, [status]);

  const run = async (action: () => void | Promise<void>, done: string, failure: string) => {
    try {
      await action();
      setStatus({ message: done, failed: false });
    } catch {
      setStatus({ message: failure, failed: true });
    }
  };
  const copy = (text: string, what: string) =>
    run(
      () => navigator.clipboard.writeText(text),
      `${what}をコピーしました`,
      'コピーできませんでした。ブラウザのクリップボード権限を確認してください',
    );

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && ref.current?.close()}
    >
      <div className="dialog-body">
        <header className="dialog-head">
          <div>
            <h2 id="dialog-title">{selection.label}</h2>
            <code>{selection.name}</code>
          </div>
          <button type="button" className="icon-button" aria-label="閉じる" onClick={() => ref.current?.close()}>
            <XIcon size={20} />
          </button>
        </header>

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
            <p className={status.failed ? 'status is-failed' : 'status'} role="status">
              {status.message}
            </p>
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
      </div>
    </dialog>
  );
}
