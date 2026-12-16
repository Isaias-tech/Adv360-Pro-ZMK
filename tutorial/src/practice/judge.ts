import { isModifierKey, keyForCode, matchesLayout, matchingKeys } from '../keyboard/index.ts';
import type { Chord, HeldKey, KeyName, Keystroke } from '../keyboard/index.ts';
import type {
  Exercise,
  MouseAction,
  MouseExercise,
  TextExercise,
  VimCommand,
  VimExercise,
} from '../lessons/types.ts';
import type { PassedBy } from '../progress/progress.ts';
import { firstDifference, normalizeText } from './compare.ts';

/** What the screen tells the judge. Codes are `KeyboardEvent.code`. */
export type PracticeInput =
  /** A key went down, without auto-repeat. `held` are the keys already down. */
  | { type: 'press'; code: string; held: readonly string[] }
  /** The text of the field changed. `lastKey` is the key that did it, if Ctrl, Alt and Win were up. */
  | { type: 'text'; text: string; lastKey?: Keystroke; capsLock?: boolean }
  /** An accent key went down in a text (`KeyboardEvent.key` is `Dead`): the text changes with the next key. */
  | { type: 'accent' }
  /** The text or the mode of the editor changed, or a command was given. For a command, `text` is the file. */
  | { type: 'vim'; text: string; mode: VimMode; commands?: readonly VimCommand[] }
  /** An action ended. `held` are the keys that were down from its start to its end. */
  | { type: 'mouse'; action: MouseAction; held: readonly string[] }
  /** The owner says it worked. */
  | { type: 'confirm' };

export type VimMode = 'normal' | 'insert' | 'visual';

export type Mistake =
  | { reason: 'wrong-key'; wanted: KeyName; pressed: KeyName }
  | { reason: 'unknown-key'; wanted: KeyName }
  | { reason: 'keypad-on'; pressed: KeyName }
  | { reason: 'wrong-side'; wanted: HeldKey; pressed: KeyName }
  /** `pressed` is null for a mouse action. */
  | { reason: 'missing-modifier'; wanted: HeldKey; pressed: KeyName | null }
  | { reason: 'extra-modifier'; pressed: KeyName }
  /** `at` is the index of the first wrong character. */
  | { reason: 'wrong-text' | 'caps-on' | 'wrong-layout'; at: number }
  | { reason: 'wrong-action'; wanted: MouseAction; done: MouseAction };

export interface PracticeState {
  status: 'waiting' | 'wrong' | 'passed';
  /** How many steps of a run are done: the index of the current one. */
  done: number;
  /** The text so far, for `text` and `vim`. */
  text: string;
  /** An accent waits for its letter. */
  accentPending: boolean;
  /** Set while the status is `wrong`. */
  mistake: Mistake | null;
  /** Set once the status is `passed`. */
  passedBy: PassedBy | null;
}

export function startExercise(exercise: Exercise): PracticeState {
  const start = exercise.kind === 'text' || exercise.kind === 'vim' ? exercise.start : undefined;
  return {
    status: 'waiting',
    done: 0,
    text: start ?? '',
    accentPending: false,
    mistake: null,
    passedBy: null,
  };
}

function waiting(state: PracticeState): PracticeState {
  return { ...state, status: 'waiting', mistake: null };
}

function wrong(state: PracticeState, mistake: Mistake): PracticeState {
  return { ...state, status: 'wrong', mistake };
}

function passed(state: PracticeState, passedBy: PassedBy): PracticeState {
  return { ...state, status: 'passed', mistake: null, passedBy };
}

function keysForCodes(codes: readonly string[]): KeyName[] {
  return codes.map(keyForCode).filter((key) => key !== null);
}

function isKeypadKey(key: KeyName): boolean {
  return key.startsWith('KP_');
}

/** Both sides of Ctrl, or of Shift. Empty for a key that exists once. */
function bothSides(held: HeldKey): readonly KeyName[] {
  const pair = (['CTRL', 'SHIFT'] as const).find(
    (modifier) => modifier === held || (matchingKeys(modifier) as readonly string[]).includes(held),
  );
  return pair ? matchingKeys(pair) : [];
}

/** Compares the keys held with those wanted. `pressed` is the key they were held for. */
function findHeldMistake(
  wanted: readonly HeldKey[],
  actual: readonly KeyName[],
  pressed: KeyName | null,
): Mistake | null {
  const extra = [...actual];
  const missing: HeldKey[] = [];
  for (const want of wanted) {
    const index = extra.findIndex((key) => matchingKeys(want).includes(key));
    if (index === -1) {
      missing.push(want);
    } else {
      extra.splice(index, 1);
    }
  }

  for (const want of missing) {
    const otherSide = extra.find((key) => bothSides(want).includes(key));
    if (otherSide) {
      return { reason: 'wrong-side', wanted: want, pressed: otherSide };
    }
  }
  if (extra[0]) {
    return { reason: 'extra-modifier', pressed: extra[0] };
  }
  if (missing[0]) {
    return { reason: 'missing-modifier', wanted: missing[0], pressed };
  }
  return null;
}

/** The mistake in one key press; null when it completes the chord, `undecided` when more is to come. */
function judgePress(chord: Chord, code: string, held: readonly string[]): Mistake | null | 'undecided' {
  const pressed = keyForCode(code);
  if (!pressed) {
    return { reason: 'unknown-key', wanted: chord.key };
  }
  const wantedModifiers = chord.held ?? [];
  const heldModifiers = keysForCodes(held).filter((key) => isModifierKey(key) && key !== pressed);

  if (isModifierKey(pressed)) {
    if (!isModifierKey(chord.key)) {
      return 'undecided';
    }
    // Modifiers wanted together may go down in any order.
    const mistake = findHeldMistake([...wantedModifiers, chord.key], [...heldModifiers, pressed], pressed);
    return mistake?.reason === 'missing-modifier' ? 'undecided' : mistake;
  }
  if (pressed !== chord.key) {
    return isKeypadKey(pressed) && !isKeypadKey(chord.key)
      ? { reason: 'keypad-on', pressed }
      : { reason: 'wrong-key', wanted: chord.key, pressed };
  }
  return findHeldMistake(wantedModifiers, heldModifiers, pressed);
}

function judgeSteps(steps: readonly Chord[], state: PracticeState, input: PracticeInput): PracticeState {
  const chord = steps[state.done];
  if (input.type !== 'press' || !chord) {
    return state;
  }
  const mistake = judgePress(chord, input.code, input.held);
  if (mistake === 'undecided') {
    return state;
  }
  if (mistake) {
    return wrong(state, mistake);
  }
  const next = waiting({ ...state, done: state.done + 1 });
  return next.done === steps.length ? passed(next, 'page') : next;
}

/** Why the character at `at` is wrong: something is switched on, or it is just wrong. */
function explainText(
  exercise: TextExercise,
  input: Extract<PracticeInput, { type: 'text' }>,
  expected: string,
  text: string,
  at: number,
): Mistake {
  const { lastKey, capsLock } = input;
  const key = lastKey && keyForCode(lastKey.code);
  if (key && isKeypadKey(key)) {
    return { reason: 'keypad-on', pressed: key };
  }
  if (lastKey && !matchesLayout(lastKey, exercise.layout ?? 'us')) {
    return { reason: 'wrong-layout', at };
  }
  if (capsLock && text[at]?.toLowerCase() === expected[at]?.toLowerCase()) {
    return { reason: 'caps-on', at };
  }
  return { reason: 'wrong-text', at };
}

function judgeText(exercise: TextExercise, state: PracticeState, input: PracticeInput): PracticeState {
  if (input.type === 'accent') {
    return { ...state, accentPending: true };
  }
  if (input.type !== 'text') {
    return state;
  }
  const text = normalizeText(input.text);
  const expected = normalizeText(exercise.expected);
  const next = waiting({ ...state, text, accentPending: false });

  const at = firstDifference(text, expected);
  if (at === null) {
    return passed(next, 'page');
  }
  const isChangingText = exercise.start !== undefined;
  if (isChangingText || at === text.length) {
    return next;
  }
  return wrong(next, explainText(exercise, input, expected, text, at));
}

function judgeVim(exercise: VimExercise, state: PracticeState, input: PracticeInput): PracticeState {
  if (input.type !== 'vim') {
    return state;
  }
  const text = normalizeText(input.text);
  const next = waiting({ ...state, text });
  const finish = exercise.finish ?? 'normal';
  const isFinished =
    finish === 'normal' ? input.mode === 'normal' : (input.commands ?? []).includes(finish);
  return isFinished && text === normalizeText(exercise.expected) ? passed(next, 'page') : next;
}

function judgeMouse(exercise: MouseExercise, state: PracticeState, input: PracticeInput): PracticeState {
  if (input.type !== 'mouse') {
    return state;
  }
  if (input.action !== exercise.action) {
    return wrong(state, { reason: 'wrong-action', wanted: exercise.action, done: input.action });
  }
  const held = keysForCodes(input.held).filter((key) => isModifierKey(key) || key === 'SPACE');
  const mistake = findHeldMistake(exercise.held, held, null);
  return mistake ? wrong(state, mistake) : passed(state, 'page');
}

/** One exercise, its state and one input give the next state. Input that does not concern it changes nothing. */
export function judge(exercise: Exercise, state: PracticeState, input: PracticeInput): PracticeState {
  if (state.status === 'passed') {
    return state;
  }
  switch (exercise.kind) {
    case 'keys':
      if (input.type === 'confirm') {
        return exercise.canBeTaken ? passed(state, 'self') : state;
      }
      return judgeSteps(exercise.steps, state, input);
    case 'self-check':
      if (input.type === 'confirm') {
        return passed(state, 'self');
      }
      return judgeSteps(exercise.chord ? [exercise.chord] : [], state, input);
    case 'text':
      return judgeText(exercise, state, input);
    case 'vim':
      return judgeVim(exercise, state, input);
    case 'mouse':
      return judgeMouse(exercise, state, input);
  }
}
