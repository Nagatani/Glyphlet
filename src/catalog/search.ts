/** 全角・半角、大文字・小文字、カタカナ・ひらがなの違いを吸収する。 */
export function normalize(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));
}

/** 空白で区切った語をすべて含む項目だけを返す関数を作る。 */
export function createSearch<T>(items: readonly T[], textOf: (item: T) => string[]) {
  const index = items.map((item) => ({ item, text: normalize(textOf(item).join('\n')) }));
  return (query: string): T[] => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    return index
      .filter(({ text }) => words.every((word) => text.includes(word)))
      .map(({ item }) => item);
  };
}
