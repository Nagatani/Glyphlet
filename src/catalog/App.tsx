import { useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  animationCatalog,
  categories,
  iconCatalog,
  illustrationCatalog,
  motionCatalog,
  type CategoryId,
  type MotionMeta,
} from '../assets/catalog';
import { NoResultsIllustration, PauseIcon, PlayIcon, SearchIcon, XIcon } from '../lib/react';
import {
  renderIllustration,
  type IconName,
  type IllustrationName,
} from '../lib/svg';
import { renderAnimation, type AnimationName } from '../lib/svg/animations';
import { renderStyledIcon } from '../lib/svg/sets';
import { AssetDialog, type Selection } from './AssetDialog';
import { Controls } from './Controls';
import { MotionDialog, MotionSection } from './Motions';
import { createSearch } from './search';
import { initialSettings, STYLES, type Settings } from './settings';
import { Svg } from './Svg';

type Filter = 'all' | CategoryId | 'illustration' | 'animation' | 'motion';

const categoryLabel = new Map(categories.map(({ id, label }) => [id as string, label]));
const searchIcons = createSearch(iconCatalog, (icon) => [
  icon.name,
  icon.name.replaceAll('-', ' '),
  icon.label,
  categoryLabel.get(icon.category) ?? '',
  ...icon.tags,
]);
const searchIllustrations = createSearch(illustrationCatalog, (item) => [
  item.name,
  item.name.replaceAll('-', ' '),
  item.label,
  item.description,
  'イラスト illustration',
]);
const searchAnimations = createSearch(animationCatalog, (item) => [
  item.name,
  item.name.replaceAll('-', ' '),
  item.label,
  item.description,
  ...item.tags,
  'アニメーション 動く animation loading',
]);
const searchMotions = createSearch(motionCatalog, (item) => [
  item.name,
  item.name.replaceAll('-', ' '),
  item.label,
  item.description,
  ...item.tags,
  '動き モーション motion',
]);

export function App() {
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [motion, setMotion] = useState<MotionMeta | null>(null);
  const [paused, setPaused] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const view = useDeferredValue(settings);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.matches('input:not([type=range], [type=radio]), select');
      if (event.key !== '/' || typing || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const matched = useMemo(
    () => ({ icons: searchIcons(query), illustrations: searchIllustrations(query), animations: searchAnimations(query), motions: searchMotions(query) }),
    [query],
  );
  const groups = categories
    .filter(({ id }) => filter === 'all' || filter === id)
    .map((category) => ({
      ...category,
      icons: matched.icons.filter((icon) => icon.category === category.id),
    }))
    .filter((group) => group.icons.length > 0);
  const illustrations = filter === 'all' || filter === 'illustration' ? matched.illustrations : [];
  const animations = filter === 'all' || filter === 'animation' ? matched.animations : [];
  const motions = filter === 'all' || filter === 'motion' ? matched.motions : [];
  const matchedCount = matched.icons.length + matched.illustrations.length + matched.animations.length + matched.motions.length;
  const total = groups.reduce((sum, group) => sum + group.icons.length, 0) + illustrations.length + animations.length + motions.length;

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'すべて', count: matchedCount },
    ...categories.map(({ id, label }) => ({
      id,
      label,
      count: matched.icons.filter((icon) => icon.category === id).length,
    })),
    { id: 'illustration', label: 'イラスト', count: matched.illustrations.length },
    { id: 'animation', label: 'アニメーション', count: matched.animations.length },
    { id: 'motion', label: '動き', count: matched.motions.length },
  ];

  return (
    <div className="layout">
      <aside className="sidebar">
        <header className="brand">
          <h1>Glyphlet</h1>
          <p>
            24px グリッドで描いた {iconCatalog.length} のアイコンを {STYLES.length} つのスタイルで。イラスト {illustrationCatalog.length} 点と、動くイラスト {animationCatalog.length} 点、要素を動かすプリセット {motionCatalog.length} 種も。
          </p>
        </header>
        <Controls
          settings={settings}
          onChange={(patch) => setSettings((current) => ({ ...current, ...patch }))}
          onReset={() => setSettings(initialSettings())}
        />
      </aside>

      <main>
        <div className="finder">
          <div className="search">
            <SearchIcon size={20} />
            <input
              ref={searchRef}
              type="search"
              aria-label="アイコン・イラスト・アニメーションを検索"
              placeholder="検索（例: 削除、カート、arrow）"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button type="button" className="icon-button" aria-label="検索語を消す" onClick={() => { setQuery(''); searchRef.current?.focus(); }}>
                <XIcon size={18} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <div className="filters" role="group" aria-label="カテゴリ">
            {filters.map(({ id, label, count }) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
                {label} <span>{count}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="visually-hidden" role="status">{total} 件</p>

        {groups.map((group) => (
          <section key={group.id}>
            <h2 className="section-title">{group.label}</h2>
            <ul className="icon-grid" style={{ '--icon-size': `${view.size}px` } as CSSProperties}>
              {group.icons.map((icon) => (
                <li key={icon.name}>
                  <button
                    type="button"
                    className="tile"
                    title={icon.label}
                    aria-label={`${icon.label}（${icon.name}）`}
                    onClick={() =>
                      setSelection({ kind: 'icon', name: icon.name as IconName, label: icon.label, tags: icon.tags })
                    }
                  >
                    <Svg
                      markup={renderStyledIcon(icon.name as IconName, {
                        size: view.size,
                        strokeWidth: view.strokeWidth,
                        color: view.color || undefined,
                        variant: view.variant,
                      })}
                    />
                    <span className="tile-name">{icon.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {illustrations.length > 0 && (
          <section>
            <h2 className="section-title">イラスト</h2>
            <ul className="illustration-grid">
              {illustrations.map((item) => (
                <li key={item.name}>
                  <button
                    type="button"
                    className="tile is-illustration"
                    onClick={() =>
                      setSelection({
                        kind: 'illustration',
                        name: item.name as IllustrationName,
                        label: item.label,
                        description: item.description,
                      })
                    }
                  >
                    <Svg
                      markup={renderIllustration(item.name as IllustrationName, {
                        color: view.color || undefined,
                        accent: view.accent,
                      })}
                    />
                    <strong>{item.label}</strong>
                    <span className="tile-name">{item.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {animations.length > 0 && (
          <section>
            <div className="section-head">
              <h2 className="section-title">アニメーション</h2>
              <button type="button" className="text-button" onClick={() => setPaused(!paused)}>
                {paused ? <PlayIcon size={16} /> : <PauseIcon size={16} />} {paused ? '動かす' : '動きを止める'}
              </button>
            </div>
            <ul className="illustration-grid" style={paused ? ({ '--gl-play': 'paused' } as CSSProperties) : undefined}>
              {animations.map((item) => (
                <li key={item.name}>
                  <button
                    type="button"
                    className="tile is-animation"
                    onClick={() =>
                      setSelection({
                        kind: 'animation',
                        name: item.name as AnimationName,
                        label: item.label,
                        description: item.description,
                      })
                    }
                  >
                    <Svg
                      markup={renderAnimation(item.name as AnimationName, {
                        color: view.color || undefined,
                        accent: view.accent,
                      })}
                    />
                    <strong>{item.label}</strong>
                    <span className="tile-name">{item.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {motions.length > 0 && <MotionSection items={motions} accent={view.accent} onSelect={setMotion} />}

        {total === 0 && (
          <div className="no-results">
            <NoResultsIllustration width={280} height={210} accent={view.accent} />
            <p>
              {filter !== 'all' && matchedCount > 0
                ? `このカテゴリに「${query}」はありません。ほかのカテゴリには ${matchedCount} 件あります。`
                : `「${query}」に合うものはありません。別の言葉や英語でも試してください。`}
            </p>
            <button type="button" className="text-button" onClick={() => { if (filter === 'all') setQuery(''); else setFilter('all'); }}>
              {filter === 'all' ? '検索語を消す' : 'すべてのカテゴリから探す'}
            </button>
          </div>
        )}
      </main>

      {motion && <MotionDialog key={motion.name} item={motion} accent={settings.accent} onClose={() => setMotion(null)} />}
      {selection && (
        <AssetDialog
          key={selection.name}
          selection={selection}
          settings={settings}
          onClose={() => setSelection(null)}
        />
      )}
    </div>
  );
}
