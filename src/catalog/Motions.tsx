import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { MotionMeta } from '../assets/catalog';
import { animate, easings, motionPresets, type Bezier, type EasingName, type MotionControls, type MotionName } from '../lib/motion';
import { isSpring } from '../lib/motion/easing';
import { CopyIcon, HeartIcon, PlayIcon, SparklesIcon } from '../lib/react';
import { Range, Segmented } from './Controls';
import { CurveEditor } from './CurveEditor';
import { Dialog, useStatus } from './Dialog';
import { motionCode, springPoints, toOptions, type MotionDraft } from './motion-code';

const GROUPS = [
  { id: 'enter', label: '登場' },
  { id: 'exit', label: '退場' },
  { id: 'attention', label: '注目' },
  { id: 'loop', label: 'くり返し' },
] as const;

/** 見本を動かす。退場のあとは、少し待ってから元に戻す。 */
function usePlayer() {
  const ref = useRef<HTMLDivElement>(null);
  const controls = useRef<MotionControls | null>(null);
  const timer = useRef(0);
  const stop = () => {
    clearTimeout(timer.current);
    controls.current?.cancel();
  };
  const play = (name: MotionName, draft: MotionDraft = {}) => {
    stop();
    const current = animate(ref.current!, name, toOptions(draft));
    controls.current = current;
    if (motionPresets[name].group !== 'exit') return;
    void current.finished.then((done) => {
      if (done) timer.current = window.setTimeout(current.cancel, 600);
    });
  };
  useEffect(() => stop, []);
  return { ref, play, stop };
}

function Tile({ item, onSelect }: { item: MotionMeta; onSelect: () => void }) {
  const { ref, play, stop } = usePlayer();
  const name = item.name as MotionName;
  return (
    <button
      type="button"
      className="tile is-motion"
      onPointerEnter={(event) => event.pointerType !== 'touch' && play(name)}
      onPointerLeave={stop}
      onFocus={(event) => event.currentTarget.matches(':focus-visible') && play(name)}
      onBlur={stop}
      onClick={() => {
        stop();
        onSelect();
      }}
    >
      <span className="motion-stage" aria-hidden="true">
        <span ref={ref} className="motion-sample">
          <SparklesIcon size={26} />
        </span>
      </span>
      <strong>{item.label}</strong>
      <span className="tile-name">{item.name}</span>
    </button>
  );
}

export function MotionSection({ items, accent, onSelect }: { items: MotionMeta[]; accent: string; onSelect: (item: MotionMeta) => void }) {
  return (
    <section style={{ '--accent': accent } as CSSProperties}>
      <h2 className="section-title">動きのプリセット</h2>
      <p className="section-note">指すと動きます。選ぶと、緩急や長さを変えてコードをコピーできます。</p>
      {GROUPS.map(({ id, label }) => {
        const list = items.filter((item) => motionPresets[item.name as MotionName].group === id);
        return (
          list.length > 0 && (
            <div key={id}>
              <h3 className="section-subtitle">{label}</h3>
              <ul className="icon-grid is-motion">
                {list.map((item) => (
                  <li key={item.name}>
                    <Tile item={item} onSelect={() => onSelect(item)} />
                  </li>
                ))}
              </ul>
            </div>
          )
        );
      })}
    </section>
  );
}

const SAMPLES = [
  { value: 'icon', label: 'アイコン' },
  { value: 'card', label: 'カード' },
  { value: 'text', label: '文字' },
] as const;
type Sample = (typeof SAMPLES)[number]['value'];

const CODES = [
  { value: 'script', label: 'JavaScript' },
  { value: 'react', label: 'React' },
  { value: 'css', label: 'CSS だけ' },
] as const;
type Code = (typeof CODES)[number]['value'];

const EASING_LABELS: Record<EasingName, string> = {
  linear: '一定',
  ease: '標準（CSS の ease）',
  'ease-in': 'ゆっくり始まる',
  'ease-out': 'ゆっくり終わる',
  'ease-in-out': '始まりと終わりがゆっくり',
  standard: 'UI の標準',
  decelerate: '登場向き',
  accelerate: '退場向き',
  'back-in': '溜めてから動く',
  'back-out': '行き過ぎて戻る',
  'back-in-out': '溜めて、行き過ぎて戻る',
};

export function MotionDialog({ item, accent, onClose }: { item: MotionMeta; accent: string; onClose: () => void }) {
  const name = item.name as MotionName;
  const preset = motionPresets[name];
  const [draft, setDraft] = useState<MotionDraft>({});
  const [sample, setSample] = useState<Sample>('icon');
  const [code, setCode] = useState<Code>('script');
  const { ref, play } = usePlayer();
  const { copy, view } = useStatus();
  const change = (patch: Partial<MotionDraft>) => setDraft((current) => ({ ...current, ...patch }));

  // つまみを動かしている間は待ち、止まったら新しい設定で動かす
  const playLatest = useRef(play);
  useEffect(() => {
    playLatest.current = play;
  });
  useEffect(() => {
    const timer = setTimeout(() => playLatest.current(name, draft), 200);
    return () => clearTimeout(timer);
  }, [name, draft, sample]);

  const presetSpring = isSpring(preset.easing);
  const usesSpring = draft.spring !== undefined || (draft.easing === undefined && presetSpring);
  // バネを既定とするプリセットでは、触るまで既定の値を示す
  const spring = draft.spring ?? { bounce: 0.4, duration: 400 };
  const easing = draft.easing ?? (presetSpring ? 'decelerate' : (preset.easing as EasingName));
  const curve: Bezier = typeof easing === 'string' ? easings[easing as EasingName] : easing;
  const selected = usesSpring ? 'spring' : typeof easing === 'string' ? easing : 'custom';
  const snippet = motionCode(name, draft)[code];

  return (
    <Dialog title={item.label} name={item.name} onClose={onClose}>
      <div className="motion-editor" style={{ '--accent': accent } as CSSProperties}>
        <div className="motion-preview">
          <div className="motion-stage is-large">
            <div ref={ref} key={sample} className={sample === 'icon' ? 'motion-sample is-large' : `motion-${sample}`}>
              {sample === 'icon' && <SparklesIcon size={40} />}
              {sample === 'card' && (
                <>
                  <HeartIcon size={22} />
                  <span>
                    <strong>保存しました</strong>
                    <br />
                    お気に入りに追加
                  </span>
                </>
              )}
              {sample === 'text' && 'こんにちは'}
            </div>
          </div>
          <button type="button" className="action" onClick={() => play(name, draft)}>
            <PlayIcon size={18} /> もう一度動かす
          </button>
          <Segmented legend="見本" name="sample" value={sample} options={[...SAMPLES]} onChange={setSample} />
          <p className="tags">用途: {item.description}</p>
        </div>

        <div className="motion-controls">
          <label className="field">
            <span className="field-head">緩急</span>
            <select
              value={selected}
              onChange={({ target: { value } }) => {
                if (value === 'spring') change({ easing: undefined, duration: undefined, spring: { bounce: 0.3, duration: 400 } });
                else change({ spring: undefined, easing: value === 'custom' ? curve : (value as EasingName) });
              }}
            >
              {Object.entries(EASING_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}（{value}）
                </option>
              ))}
              <option value="spring">バネ（spring）</option>
              <option value="custom">自由に作る（cubic-bezier）</option>
            </select>
          </label>
          <CurveEditor
            curve={curve}
            points={usesSpring ? springPoints(spring) : undefined}
            onChange={(easing) => change({ easing, spring: undefined })}
          />
          {usesSpring ? (
            <>
              <Range label="弾み" unit="" value={spring.bounce ?? 0.3} min={0} max={0.8} step={0.05} onChange={(bounce) => change({ easing: undefined, spring: { ...spring, bounce } })} />
              <Range label="速さ" unit="ms" value={spring.duration ?? 400} min={100} max={1500} step={50} onChange={(duration) => change({ easing: undefined, spring: { ...spring, duration } })} />
            </>
          ) : (
            <Range label="長さ" unit="ms" value={draft.duration ?? preset.duration} min={100} max={5000} step={50} onChange={(duration) => change({ duration })} />
          )}
          {typeof preset.distance === 'number' && (
            <Range label="移動の長さ" value={(draft.distance as number | undefined) ?? preset.distance} min={2} max={200} step={2} onChange={(distance) => change({ distance })} />
          )}
          {preset.scale !== undefined && (
            <Range label="倍率" unit="" value={draft.scale ?? preset.scale} min={0} max={2} step={0.05} onChange={(scale) => change({ scale })} />
          )}
          {preset.angle !== undefined && (
            <Range label="角度" unit="°" value={draft.angle ?? preset.angle} min={-360} max={360} step={2} onChange={(angle) => change({ angle })} />
          )}
          <button type="button" className="text-button" onClick={() => setDraft({})}>
            既定の動きに戻す
          </button>
        </div>
      </div>

      <div className="motion-code">
        <Segmented legend="コード" name="code" value={code} options={[...CODES]} onChange={setCode} />
        <pre tabIndex={0} aria-label="コード">
          <code>{snippet}</code>
        </pre>
        <button type="button" className="action is-primary" onClick={() => copy(snippet, 'コード')}>
          <CopyIcon size={18} /> コードをコピー
        </button>
        {view}
      </div>
    </Dialog>
  );
}
