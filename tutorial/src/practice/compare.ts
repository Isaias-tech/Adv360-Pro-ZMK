/** One form for texts that look the same: one character per accented letter, `\n` line endings. */
export function normalizeText(text: string): string {
  return text.replace(/\r\n?/g, '\n').normalize('NFC');
}

/** The index of the first character that differs, or null when the texts are equal. */
export function firstDifference(text: string, expected: string): number | null {
  if (text === expected) {
    return null;
  }
  let index = 0;
  while (index < text.length && text[index] === expected[index]) {
    index += 1;
  }
  return index;
}

/** Line numbers, from 1, of the lines that the other text does not have in the same order. */
export interface DifferingLines {
  text: number[];
  expected: number[];
}

/** `common[i][j]` is the most lines, in order, that `a` from line i and `b` from line j share. */
function countCommonLines(a: readonly string[], b: readonly string[]): number[][] {
  const common = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      common[i]![j] =
        a[i] === b[j] ? common[i + 1]![j + 1]! + 1 : Math.max(common[i + 1]![j]!, common[i]![j + 1]!);
    }
  }
  return common;
}

/** Compares like a diff, so that one line too many does not mark every line after it. */
export function differingLines(text: string, expected: string): DifferingLines {
  const textLines = normalizeText(text).split('\n');
  const expectedLines = normalizeText(expected).split('\n');
  const common = countCommonLines(textLines, expectedLines);
  const differing: DifferingLines = { text: [], expected: [] };

  let i = 0;
  let j = 0;
  while (i < textLines.length || j < expectedLines.length) {
    const bothLeft = i < textLines.length && j < expectedLines.length;
    if (bothLeft && textLines[i] === expectedLines[j]) {
      i += 1;
      j += 1;
    } else if (j === expectedLines.length || (bothLeft && common[i + 1]![j]! >= common[i]![j + 1]!)) {
      i += 1;
      differing.text.push(i);
    } else {
      j += 1;
      differing.expected.push(j);
    }
  }
  return differing;
}
