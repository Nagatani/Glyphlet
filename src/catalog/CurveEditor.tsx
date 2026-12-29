import { useId, useRef, type PointerEvent } from 'react';
import type { Bezier } from '../lib/motion';

// 縦は行き過ぎる動きも見えるように、-0.75〜1.75 の範囲を描く
const [LEFT, WIDTH, TOP, HEIGHT, MIN, MAX] = [16, 208, 8, 224, -0.75, 1.75];
const px = (x: number) => LEFT + x * WIDTH;
const py = (y: number) => TOP + ((MAX - y) / (MAX - MIN)) * HEIGHT;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round = (value: number) => Math.round(value * 100) / 100;

interface Props {
  curve: Bezier;
  /** バネの曲線。渡すと、表示だけになる */
  points?: [x: number, y: number][];
  onChange: (curve: Bezier) => void;
}

const LABELS = ['x1', 'y1', 'x2', 'y2'] as const;

/** 緩急の曲線。2 つの点を動かすか、下の数値で変える。 */
export function CurveEditor({ curve, points, onChange }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();
  const [x1, y1, x2, y2] = curve;
  const update = (index: number, value: number) => {
    const next = [...curve] as [number, number, number, number];
    next[index] = index % 2 === 0 ? clamp(value, 0, 1) : clamp(value, MIN, MAX);
    onChange(next);
  };
  const drag = (point: 0 | 1) => (event: PointerEvent<SVGCircleElement>) => {
    if (event.type === 'pointerdown') event.currentTarget.setPointerCapture(event.pointerId);
    else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = ref.current!.getBoundingClientRect();
    const x = round(clamp((((event.clientX - box.left) / box.width) * 240 - LEFT) / WIDTH, 0, 1));
    const y = round(clamp(MAX - ((((event.clientY - box.top) / box.height) * 240 - TOP) / HEIGHT) * (MAX - MIN), MIN, MAX));
    onChange(point === 0 ? [x, y, x2, y2] : [x1, y1, x, y]);
  };
  const handle = (point: 0 | 1, x: number, y: number) => (
    <>
      <path className="curve-arm" d={`M${px(point)} ${py(point)}L${px(x)} ${py(y)}`} />
      <circle className="curve-handle" cx={px(x)} cy={py(y)} r="8" onPointerDown={drag(point)} onPointerMove={drag(point)} />
    </>
  );
  return (
    <div className="curve">
      <svg ref={ref} viewBox="0 0 240 240" aria-hidden="true">
        <path className="curve-frame" d={`M${px(0)} ${py(1)}H${px(1)}V${py(0)}H${px(0)}z`} />
        {points ? (
          <path className="curve-line" d={`M${points.map(([x, y]) => `${px(x)} ${py(y)}`).join('L')}`} />
        ) : (
          <>
            <path className="curve-line" d={`M${px(0)} ${py(0)}C${px(x1)} ${py(y1)} ${px(x2)} ${py(y2)} ${px(1)} ${py(1)}`} />
            {handle(0, x1, y1)}
            {handle(1, x2, y2)}
          </>
        )}
      </svg>
      {!points && (
        <div className="curve-values">
          {LABELS.map((label, index) => (
            <label key={label} htmlFor={`${id}-${label}`}>
              {label}
              <input
                id={`${id}-${label}`}
                type="number"
                step={0.05}
                min={index % 2 === 0 ? 0 : MIN}
                max={index % 2 === 0 ? 1 : MAX}
                value={curve[index]}
                onChange={(event) => Number.isFinite(event.target.valueAsNumber) && update(index, event.target.valueAsNumber)}
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
