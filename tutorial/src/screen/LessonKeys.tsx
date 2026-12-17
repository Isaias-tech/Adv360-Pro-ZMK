import { chordsForCharacter, cueChord, keyboard } from '../keyboard/index.ts';
import type { Chord, KeyData } from '../keyboard/index.ts';
import { lessonExercises } from '../lessons/types.ts';
import type { Exercise, Lesson } from '../lessons/types.ts';
import styles from './LessonKeys.module.css';

function chordsIn(exercise: Exercise): readonly Chord[] {
  switch (exercise.kind) {
    case 'keys':
      return exercise.steps;
    case 'self-check':
      return exercise.chord ? [exercise.chord] : [];
    case 'text':
      return [...new Set(exercise.expected)].flatMap((character) =>
        chordsForCharacter(keyboard, character, exercise.layout ?? 'us'),
      );
    case 'mouse':
      return exercise.held.filter((key) => key !== 'CTRL' && key !== 'SHIFT').map((key) => ({ key }));
    case 'vim':
      return [];
  }
}

function positionsIn(lesson: Lesson): Set<number> {
  const chords = lessonExercises(lesson).flatMap(chordsIn);
  const cues = chords.flatMap((chord) => cueChord(keyboard, chord).cues);
  return new Set(cues.flatMap(({ keys }) => keys.map(({ position }) => position)));
}

function Key({ box, isUsed }: { box: KeyData['box']; isUsed: boolean }) {
  const gap = 0.05;
  return (
    <rect
      className={isUsed ? styles.used : styles.key}
      x={box.x + gap}
      y={box.y + gap}
      width={box.width - 2 * gap}
      height={box.height - 2 * gap}
      rx={0.12}
      transform={`rotate(${box.rotation} ${box.rotationX} ${box.rotationY})`}
    />
  );
}

/** A small keyboard with the keys that a lesson asks for filled in. */
export function LessonKeys({ lesson }: { lesson: Lesson }) {
  const used = positionsIn(lesson);
  if (used.size === 0) {
    return null;
  }
  return (
    <figure className={styles.figure}>
      <svg viewBox="-0.1 -0.1 18.2 8.05" aria-hidden="true">
        {keyboard.keys.map(({ position, box }) => (
          <Key key={position} box={box} isUsed={used.has(position)} />
        ))}
      </svg>
      <figcaption>Keys in {lesson.title}</figcaption>
    </figure>
  );
}
