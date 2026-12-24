import { describe, expect, it } from 'vitest';
import { boundsOf, parsePath, strokeLength } from '../scripts/geometry';
import { parseSvg } from './xml';

const path = (d: string) => [{ tag: 'path', attrs: { d } }];

describe('geometry', () => {
  it('円弧の膨らみを外接矩形に含める', () => {
    const bounds = boundsOf(path('M4 12a8 8 0 0 1 16 0'));
    expect(bounds.minY).toBeCloseTo(4, 1);
    expect(bounds.maxY).toBeCloseTo(12, 5);
  });

  it('省略記法と S コマンドを扱える', () => {
    expect(parsePath('M0 0l1 1 2 2').map((command) => command.code)).toEqual(['M', 'L', 'L']);
    const bounds = boundsOf(path('M0 10c0-10 10-10 10 0s10 10 10 0'));
    expect(bounds.maxY).toBeCloseTo(17.5, 1);
  });

  it('長さを計算できる', () => {
    expect(strokeLength(path('M0 0h3v4z'))).toBeCloseTo(12);
    const circle = [{ tag: 'circle', attrs: { cx: '0', cy: '0', r: '1' } }];
    expect(strokeLength(circle)).toBeCloseTo(2 * Math.PI, 1);
  });

  it.each(['', 'L1 1', 'M1', 'M0 0 L1', 'M0 0 Q1 1 2 2', 'M0 0 l1 1 x', 'M0 0 a1 1 0 2 0 1 1'])(
    '不正なパス "%s" を拒否する',
    (d) => {
      expect(() => parsePath(d)).toThrow();
    },
  );

  it('壊れた XML を検出できる', () => {
    expect(() => parseSvg('<svg><path d="M0 0"></svg>')).toThrow();
    expect(() => parseSvg('<svg><path d=M0 /></svg>')).toThrow();
    expect(() => parseSvg('<svg/>')).not.toThrow();
  });
});
