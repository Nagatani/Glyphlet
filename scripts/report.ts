/** 各アイコンの線の総延長と外形を一覧にし、視覚的な重さの偏りを見つけやすくする。 */
import { boundsOf, strokeLength } from './geometry.ts';
import { listNames, readSource, shapesIn, splitLayers } from './source.ts';

const rows = listNames('icons').map((name) => {
  const shapes = shapesIn(splitLayers(readSource('icons', name)).line);
  const { minX, minY, maxX, maxY } = boundsOf(shapes);
  return {
    name,
    length: Number(strokeLength(shapes).toFixed(1)),
    x: `${minX.toFixed(2)}..${maxX.toFixed(2)}`,
    y: `${minY.toFixed(2)}..${maxY.toFixed(2)}`,
    offCenter: Number(Math.hypot((minX + maxX) / 2 - 12, (minY + maxY) / 2 - 12).toFixed(2)),
  };
});
rows.sort((a, b) => a.length - b.length);
console.table(rows);
