import type { IconName } from '../lib/svg';
import { renderStyledIcon } from '../lib/svg/sets';
import type { Settings } from './settings';
import { Svg } from './Svg';

/** 選んだアイコンを、よくある UI 部品の中に置いて確認する。 */
export function UsagePreview({ name, label, settings }: { name: IconName; label: string; settings: Settings }) {
  const { strokeWidth, variant } = settings;
  const icon = (target: IconName, size: number, color?: string) => (
    <Svg markup={renderStyledIcon(target, { size, strokeWidth, variant, color })} />
  );
  const neighbors: [IconName, string][] = [
    [name === 'home' ? 'grid' : 'home', name === 'home' ? '一覧' : 'ホーム'],
    [name === 'user' ? 'settings' : 'user', name === 'user' ? '設定' : 'マイページ'],
  ];

  return (
    <section className="usage" aria-label="実使用プレビュー">
      <h3>使ったときの見え方</h3>
      <div className="usage-grid">
        <figure>
          <div className="usage-stage">
            <span className="demo-button is-primary">{icon(name, 18)}{label}</span>
            <span className="demo-button">{icon(name, 18)}{label}</span>
            <span className="demo-button is-icon">{icon(name, 18)}</span>
          </div>
          <figcaption>ボタン（18px）</figcaption>
        </figure>
        <figure>
          <div className="usage-stage">
            <div className="demo-nav">
              <span>{icon(neighbors[0]![0], 22)}{neighbors[0]![1]}</span>
              <span className="is-active">{icon(name, 22)}{label}</span>
              <span>{icon(neighbors[1]![0], 22)}{neighbors[1]![1]}</span>
            </div>
          </div>
          <figcaption>ナビゲーションバー（22px）</figcaption>
        </figure>
        <figure>
          <div className="usage-stage">
            <div className="demo-alert">
              {icon(name, 24, settings.color || undefined)}
              <p>
                <strong>変更を保存しました</strong>
                <span>内容はすぐに反映されます。</span>
              </p>
            </div>
          </div>
          <figcaption>アラートカード（24px）</figcaption>
        </figure>
      </div>
    </section>
  );
}
