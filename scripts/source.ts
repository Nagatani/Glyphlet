/** `src/assets/` のマスター SVG を読み込む共通処理。 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Shape } from './geometry.ts';

const ASSETS = join(import.meta.dirname, '../src/assets');

export type AssetKind = 'icons' | 'illustrations' | 'animations';

export function listNames(kind: AssetKind): string[] {
  return readdirSync(join(ASSETS, kind))
    .filter((file) => file.endsWith('.svg'))
    .map((file) => file.slice(0, -'.svg'.length))
    .sort();
}

export function readSource(kind: AssetKind, name: string): string {
  return readFileSync(join(ASSETS, kind, `${name}.svg`), 'utf8');
}

/** ルートの `<svg>` を外し、タグ間の空白を詰めた中身を返す。 */
export function innerMarkup(svg: string): string {
  const match = /^<svg\b[^>]*>([\s\S]*)<\/svg>\s*$/.exec(svg);
  if (!match) throw new Error('ルート要素が <svg> ではありません');
  return match[1]!.replace(/>\s+</g, '><').replace(/\s+\/>/g, '/>').trim();
}

/** アニメーションを、大きさ・CSS・図形に分ける。CSS は 1 行に詰める。 */
export function splitAnimation(svg: string) {
  const root = /^<svg\b[^>]* viewBox="0 0 (\d+) (\d+)"[^>]* stroke-width="(\d+)"/.exec(svg);
  const match = /^<style>([\s\S]*?)<\/style>([\s\S]+)$/.exec(innerMarkup(svg));
  if (!root || !match) throw new Error('viewBox と stroke-width、先頭の <style> が必要です');
  return {
    width: Number(root[1]),
    height: Number(root[2]),
    strokeWidth: Number(root[3]),
    css: match[1]!.trim().replace(/\s*\n\s*/g, ''),
    body: match[2]!,
  };
}

/** アイコンの中身を、淡い塗りと線画の 2 レイヤーに分ける。 */
export function splitLayers(svg: string): { tone: string; line: string } {
  const match = /^(<g data-layer="tone"[^>]*>.*?<\/g>)(.+)$/.exec(innerMarkup(svg));
  if (!match) throw new Error('先頭に <g data-layer="tone"> が必要です');
  return { tone: match[1]!, line: match[2]! };
}

export function shapesIn(markup: string): Shape[] {
  return [...markup.matchAll(/<(path|circle|rect|ellipse)\b([^>]*)>/g)].map((match) => ({
    tag: match[1]!,
    attrs: Object.fromEntries(
      [...match[2]!.matchAll(/([\w-]+)="([^"]*)"/g)].map((attr) => [attr[1]!, attr[2]!]),
    ),
  }));
}
