import type { Lesson, TextExercise } from './types.ts';
import { code, words } from './words.ts';

/** A text typed with Windows on the Latin American Spanish layout. */
function spanishText(id: string, ask: string, expected: string, note?: string): TextExercise {
  return { id, kind: 'text', layout: 'es', ask, expected, ...(note ? { note } : {}) };
}

export const spanish: Lesson = {
  id: 'spanish',
  track: 'writing',
  title: 'Spanish',
  needs: 'english',
  outcome: 'You can write Spanish with every accent and every opening sign.',
  parts: [
    {
      heading: 'Change the layout first',
      text: [
        words`The keyboard sends the same keys; Windows decides which letters they make. ${'LGUI'} with ${'SPACE'} goes to the next layout. Use Spanish (Latin America) here, and go back to US for code.`,
        words`Ctrl with Shift changes it too, also when you did not mean to. If signs come out wrong, look at the layout first.`,
        words`The drawing now shows what each key types in Spanish. ñ has its own key again: right of ${'L'}, where ${'SEMI'} was.`,
      ],
      statements: [
        { key: 'LGUI', hand: 'right', finger: 'thumb' },
        { key: 'SPACE', hand: 'left', finger: 'thumb' },
        { key: 'L', hand: 'right', finger: 'ring', place: 'home row' },
        { key: 'SEMI', hand: 'right', finger: 'pinky', place: 'home row' },
      ],
      exercises: [
        spanishText(
          'spanish-switch',
          'Switch to Spanish, then type ñ',
          'ñ',
          'Press Win+Space until the taskbar shows ESP. If nothing changes, leave full screen and try again.',
        ),
        spanishText('spanish-enye', 'Type the words', 'año, niña, mañana, España'),
      ],
    },
    {
      heading: 'Accents: first the accent, then the letter',
      text: [
        words`The accent is on the ${'LBKT'} key, in the lowest row of the right hand. Press it and let go: nothing appears yet. Then press the vowel, and both come out as one letter.`,
        words`With the left ${'LSHFT'}, the same key gives the two dots of ü.`,
      ],
      statements: [{ key: 'LBKT', hand: 'right', finger: 'ring', place: 'lowest row' }],
      exercises: [
        spanishText('spanish-a', 'The accent, then a', 'á'),
        spanishText('spanish-e', 'The accent, then e', 'é'),
        spanishText('spanish-i', 'The accent, then i', 'í'),
        spanishText('spanish-o', 'The accent, then o', 'ó'),
        spanishText('spanish-u', 'The accent, then u', 'ú'),
        spanishText('spanish-diaeresis', 'Shift with the accent key, then u', 'ü'),
        spanishText('spanish-accent-words', 'Type the words', 'página, café, aquí, botón, menú'),
        spanishText('spanish-diaeresis-words', 'Type the words', 'pingüino, bilingüe, vergüenza'),
        spanishText(
          'spanish-capital-accents',
          'Capitals keep their accent',
          'Él, Ángela, Índice, Óscar, Última',
          'The accent first, without Shift. Then Shift with the letter.',
        ),
      ],
    },
    {
      heading: 'Signs that open and close',
      text: [
        words`The opening signs are on the ${'EQUAL'} key, left of ${'N1'}: ¿ alone, ¡ with the right ${'RSHFT'}. The closing ? is Shift with ${'MINUS'}, and ! is where it always was, on ${'N1'}.`,
        words`The other signs moved as well. The comma and the period stay; with Shift they are the semicolon and the colon. The dash is on ${'FSLH'}, the double quote on ${'N2'}, and the parentheses on ${'N8'} and ${'N9'}.`,
      ],
      statements: [
        { key: 'EQUAL', hand: 'left', finger: 'pinky', place: 'number row' },
        { key: 'N1', hand: 'left', finger: 'pinky', place: 'number row' },
        { key: 'MINUS', hand: 'right', finger: 'pinky', place: 'number row' },
      ],
      exercises: [
        spanishText('spanish-open-question', 'The sign that opens a question', '¿'),
        spanishText('spanish-open-exclamation', 'The same key with Shift', '¡'),
        spanishText('spanish-question', 'Type the question', '¿Qué hora es?'),
        spanishText('spanish-exclamation', 'Type the sentence', '¡Qué buena idea!'),
        spanishText(
          'spanish-signs',
          'Type the sentence',
          'Faltan dos cosas: el título (muy largo) y el botón "Guardar"; lo demás está bien.',
        ),
      ],
    },
    {
      heading: 'Write in Spanish',
      text: [
        words`Whole texts now. The accent and its vowel should start to feel like one movement: right hand, then the letter.`,
      ],
      exercises: [
        spanishText(
          'spanish-message',
          'Write the message',
          [
            'Hola, Íñigo:',
            '',
            '¿Cómo estás? Ya terminé el diseño de la página de inicio.',
            '¿Podrías revisarlo mañana? Así lo publicamos el miércoles.',
            '',
            '¡Muchas gracias!',
          ].join('\n'),
        ),
        spanishText(
          'spanish-story',
          'Write the paragraph',
          'Mi abuela decía que el pingüino es un pájaro con frac. Cada año, en otoño, íbamos al ' +
            'zoológico y ella siempre le preguntaba a uno: "¿Y tú, adónde vas tan elegante?". ' +
            'Nunca contestó, pero jamás perdimos la ilusión.',
        ),
        spanishText(
          'spanish-work',
          'Write the paragraph',
          'El menú se abría solo en los teléfonos más pequeños. Cambié el tamaño del botón, añadí ' +
            'una animación corta y quité la sombra. ¿Se ve mejor? Creo que sí. ¡Por fin!',
        ),
      ],
    },
    {
      heading: 'Signs with Ctrl and Alt',
      text: [
        words`A few signs need Ctrl and Alt together: one thumb on each, ${'LALT'} left and ${'RCTRL'} right. @ is with ${'Q'}, the backslash with ${'MINUS'}, and ~ with ${'RBKT'}.`,
        words`The braces and square brackets are on ${'SQT'} and ${'BSLH'}: ${code('{')} and ${code('}')} alone, ${code('[')} and ${code(']')} with Shift.`,
        words`The signs for less than and greater than cannot be typed in this layout: they are on a key that this keyboard does not have. For code, go back to US.`,
      ],
      statements: [
        { key: 'LALT', hand: 'left', finger: 'thumb' },
        { key: 'RCTRL', hand: 'right', finger: 'thumb' },
      ],
      exercises: [
        spanishText('spanish-at', 'Ctrl and Alt with Q', '@'),
        spanishText('spanish-email', 'Type the address', 'hola@ejemplo.com'),
        spanishText('spanish-backslash', 'Type the folder', 'C:\\diseño\\año'),
        spanishText('spanish-tilde', 'Ctrl and Alt with the key of +', '~'),
        spanishText('spanish-brackets', 'Type the line', '[uno] {dos}'),
      ],
    },
    {
      heading: 'And back',
      text: [
        words`Leave Windows on the US layout when you finish: the other lessons and your code expect it.`,
      ],
      exercises: [
        {
          id: 'spanish-switch-back',
          kind: 'text',
          ask: 'Switch to US, then type the line',
          note: 'Press Win+Space until the taskbar shows ENG.',
          expected: 'const ok = a < b;',
        },
      ],
    },
  ],
};
