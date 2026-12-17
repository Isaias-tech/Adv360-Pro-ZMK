/** Where each key is, in words, in the order of the keymap. `above N` names the key at position N. */
const ROWS: readonly (readonly string[])[] = [
  Array<string>(14).fill('number row'),
  Array<string>(14).fill('row above home'),
  [
    ...Array<string>(7).fill('home row'),
    'above 66',
    'small column, top',
    'small column, top',
    'above 69',
    ...Array<string>(7).fill('home row'),
  ],
  [
    ...Array<string>(6).fill('row below home'),
    'small column, middle',
    'small column, middle',
    ...Array<string>(6).fill('row below home'),
  ],
  [
    ...Array<string>(5).fill('lowest row'),
    'near large key',
    'far large key',
    'small column, bottom',
    'small column, bottom',
    'far large key',
    'near large key',
    ...Array<string>(5).fill('lowest row'),
  ],
];

const PLACES = ROWS.flat();

/** `nameAt` gives the name of another key, so that "above Enter" follows the keymap. */
export function placeInWords(position: number, nameAt: (position: number) => string): string {
  const words = PLACES[position] ?? '';
  return words.replace(/^above (\d+)$/, (_, below: string) => `above ${nameAt(Number(below))}`);
}
