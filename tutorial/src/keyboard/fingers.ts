export type Hand = 'left' | 'right';
export type Finger = 'pinky' | 'ring' | 'middle' | 'index' | 'thumb';

const FINGER_BY_LETTER: Record<string, Finger> = {
  p: 'pinky',
  r: 'ring',
  m: 'middle',
  i: 'index',
  t: 'thumb',
};

/** One letter per key, in the order of the keymap: left half | right half. */
const FINGER_ROWS = [
  'pprmiii | iiimrpp',
  'pprmiii | iiimrpp',
  'pprmiii tt | tt iiimrpp',
  'pprmii t | t iimrpp',
  'pprmi ttt | ttt imrpp',
];

function readHalf(letters: string, hand: Hand) {
  return [...letters.replaceAll(' ', '')].map((letter) => {
    const finger = FINGER_BY_LETTER[letter];
    if (!finger) {
      throw new Error(`The finger table has an unknown letter "${letter}".`);
    }
    return { hand, finger };
  });
}

export const FINGERS = FINGER_ROWS.flatMap((row) => {
  const [left = '', right = ''] = row.split('|');
  return [...readHalf(left, 'left'), ...readHalf(right, 'right')];
});
