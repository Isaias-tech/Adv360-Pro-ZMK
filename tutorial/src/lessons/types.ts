import type { Chord, Finger, Hand, HeldKey, KeyName, Layout } from '../keyboard/index.ts';

/** `main` comes first; the other two open side by side after it. */
export type Track = 'main' | 'vim' | 'writing';

export interface Lesson {
  /** Kept in the saved progress and in the address: never change or reuse it. */
  id: string;
  track: Track;
  title: string;
  /** The id of the lesson that opens this one; null for the first. */
  needs: string | null;
  /**
   * Set on a Mac version whose exercises are not the Windows ones. Each version is then finished by
   * itself, and either one opens the next lesson.
   */
  finishedApart?: boolean;
  /** One sentence for the end of the lesson. */
  outcome: string;
  parts: LessonPart[];
  /** Vim: the keys of the chapter. */
  keyTable?: KeyTableRow[];
  /** Vim: the ids of the chapters this one builds on. */
  usesChapters?: string[];
}

export interface KeyTableRow {
  keys: string;
  meaning: string;
}

/** Explains one thing, then asks for it. */
export interface LessonPart {
  heading: string;
  text: Paragraph[];
  /** What the text says about the keyboard, so that a test can compare it with the keymap. */
  statements?: Statement[];
  exercises: Exercise[];
}

export type Paragraph = readonly Inline[];

/** Plain words, the name of a key, or code. */
export type Inline = string | { key: KeyName } | { code: string };

/** `place` is one of the places in `keyboard/places.ts`. `missingKey` is a firmware name, such as `RALT`. */
export type Statement =
  | { key: KeyName; hand: Hand; finger?: Finger; place?: string }
  | { missingKey: string }
  /**
   * On the layer with the id `layer`, the key that sends `at` on the base layer does `does`, as
   * written in the keymap: `{ layer: 'fn', at: 'EQUAL', does: '&kp F1' }`.
   */
  | { layer: string; at: KeyName; does: string }
  /** The keys that turn a layer on: one `hand` and `place` each. */
  | { layerKeys: string; are: { hand: Hand; place: string }[] };

interface ExerciseBase {
  /**
   * Kept in the saved progress: unique over all lessons; never change or reuse it. The Windows and the
   * Mac version share it only when they ask for the same keys; otherwise the Mac one starts with `mac-`.
   */
  id: string;
  /** The short line shown large. */
  ask: string;
  /** One sentence under it. */
  note?: string;
  /** The layout it needs in Windows or macOS: `us` when absent. */
  layout?: Layout;
  /** Addresses that document the shortcuts in it. */
  sources?: string[];
}

/** Chords to press one after the other. */
export interface KeysExercise extends ExerciseBase {
  kind: 'keys';
  steps: Chord[];
  /** `shown` when absent. */
  cue?: 'shown' | 'from-memory';
  /** The browser, Windows or macOS may take it, so the owner can also confirm it. */
  canBeTaken?: boolean;
}

/** A text to type or, with `start`, a text to change. Judged by the resulting text. */
export interface TextExercise extends ExerciseBase {
  kind: 'text';
  start?: string;
  /** Where the cursor starts, in characters: at the end when absent. */
  cursor?: number;
  expected: string;
  hint?: string;
  solution?: string;
}

export type VimCommand = 'write' | 'quit';

/** What ends a Vim exercise once the text is right: normal mode, `:w` or `:q`. */
export type VimFinish = 'normal' | VimCommand;

/** A text to change in the Vim editor. Judged by the resulting text. */
export interface VimExercise extends ExerciseBase {
  kind: 'vim';
  start: string;
  /** Counted from 1, as Vim does: the first character when absent. */
  cursor?: { line: number; column: number };
  expected: string;
  /** Vim's name for the type of file, such as `typescript`. */
  fileType?: string;
  /** `normal` when absent. */
  finish?: VimFinish;
  hint: string;
  /**
   * The keys that solve it in Vim's own notation, such as `<Esc>`, `<CR>` and `<C-v>`, one item per
   * command. The page shows them as the last step of help, and they are run in the real editor.
   */
  solution: readonly string[];
  /** A task for which the page offers the hint but never the solution. */
  hidesSolution?: boolean;
}

export type MouseAction = 'click' | 'drag' | 'wheel';

/** An action with the mouse while keys are held. */
export interface MouseExercise extends ExerciseBase {
  kind: 'mouse';
  held: HeldKey[];
  action: MouseAction;
}

export type SelfCheckStep = { text: string } | { command: string };

/** Something the page cannot see, or that would close or leave it. The owner confirms it. */
export interface SelfCheckExercise extends ExerciseBase {
  kind: 'self-check';
  /** Where to do it: "Windows", "Vim in Terminal". */
  place: string;
  /** What pressing it here would do: "switch to another window". */
  effect?: string;
  /** With the keyboard locked, the page can see this chord after all. */
  chord?: Chord;
  /** Windows or macOS takes the chord even then: it is only shown. */
  alwaysTaken?: boolean;
  /** Shown instead of a chord, for a key with no name here: its raw text in the keymap. */
  binding?: string;
  steps?: SelfCheckStep[];
}

export type Exercise =
  | KeysExercise
  | TextExercise
  | VimExercise
  | MouseExercise
  | SelfCheckExercise;

export function lessonExercises(lesson: Lesson): Exercise[] {
  return lesson.parts.flatMap((part) => part.exercises);
}
