import { DOMParser, type Element } from '@xmldom/xmldom';
import { expect } from 'vitest';

/** 厳密な XML として解析する。警告を含め、構文の問題があればテストを失敗させる。 */
export function parseSvg(svg: string): Element {
  const problems: string[] = [];
  const onError = (level: string, message: string) => problems.push(`${level}: ${message}`);
  let root: Element | null = null;
  try {
    root = new DOMParser({ onError }).parseFromString(svg, 'image/svg+xml').documentElement;
  } catch (error) {
    problems.push(String(error));
  }
  expect(problems).toEqual([]);
  expect(root?.localName).toBe('svg');
  return root!;
}

export const descendants = (element: Element): Element[] => [
  ...element.getElementsByTagName('*'),
];

export const attributesOf = (element: Element): Record<string, string> =>
  Object.fromEntries([...element.attributes].map(({ name, value }) => [name, value]));

/** 子孫の構造だけを比較できる形にする。 */
export const structureOf = (element: Element): unknown =>
  descendants(element).map((child) => [
    child.localName,
    attributesOf(child),
    (child.parentNode as Element).localName,
  ]);
