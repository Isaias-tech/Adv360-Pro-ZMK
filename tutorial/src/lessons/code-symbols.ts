import { holding } from './steps.ts';
import type { Lesson } from './types.ts';
import { code, words } from './words.ts';

/** Joined with line ends, so that the code reads here as it does on the page. */
function lines(...text: string[]): string {
  return text.join('\n');
}

export const codeSymbols: Lesson = {
  id: 'code-symbols',
  track: 'main',
  title: 'Code symbols',
  needs: 'layers',
  outcome: 'You can type a component, a style and a command without looking for a symbol.',
  parts: [
    {
      heading: 'Pairs',
      text: [
        words`Code is full of pairs. ${code('(')} and ${code(')')} are Shift with ${'N9'} and ${'N0'}: hold the left ${'LSHFT'}. ${'LBKT'} and ${'RBKT'} you know already, and with Shift they are the braces.`,
        words`Type both halves of a pair, also where your editor adds the second one for you. Here you type every character.`,
      ],
      statements: [
        { key: 'N9', hand: 'right', finger: 'ring', place: 'number row' },
        { key: 'N0', hand: 'right', finger: 'pinky', place: 'number row' },
      ],
      exercises: [
        {
          id: 'parentheses',
          kind: 'keys',
          ask: 'Open and close, with the left Shift',
          steps: holding(['LSHFT'], 'N9', 'N0', 'N9', 'N0'),
        },
        {
          id: 'code-function',
          kind: 'text',
          ask: 'Type the line',
          expected: 'function reset() {}',
        },
        {
          id: 'code-state',
          kind: 'text',
          ask: 'Type the line',
          expected: 'const [open, setOpen] = useState(false);',
        },
        {
          id: 'code-arrow',
          kind: 'text',
          ask: 'Type the line',
          expected: 'const ids = users.map((user) => user.id);',
        },
      ],
    },
    {
      heading: 'Quotes and backticks',
      text: [
        words`${'SQT'} is beside ${'SEMI'}, under your right little finger. With the left Shift it is the double quote. The backtick is in the lowest row, left.`,
        words`In a template string the dollar sign is Shift with ${'N4'}: hold the right ${'RSHFT'}, then the left one for the brace.`,
      ],
      statements: [
        { key: 'SQT', hand: 'right', finger: 'pinky', place: 'home row' },
        { key: 'SEMI', hand: 'right', finger: 'pinky', place: 'home row' },
        { key: 'GRAVE', hand: 'left', place: 'lowest row' },
        { key: 'N4', hand: 'left', place: 'number row' },
      ],
      exercises: [
        {
          id: 'code-import',
          kind: 'text',
          ask: 'Type the line',
          expected: "import { useState } from 'react';",
        },
        {
          id: 'code-template',
          kind: 'text',
          ask: 'Type the line',
          expected: 'const url = `/users/${user.id}`;',
        },
        {
          id: 'code-link',
          kind: 'text',
          ask: 'Type the line',
          expected: '<a href="/about" className="nav-link">About</a>',
        },
      ],
    },
    {
      heading: 'Comparing and calculating',
      text: [
        words`${code('!')} ${code('%')} ${code('+')} are under the left hand, so the right one holds Shift. ${code('&')} ${code('*')} ${code('|')} ${code('<')} ${code('>')} ${code('?')} are under the right, so the left one holds it.`,
        words`Doubled signs, such as ${code('&&')} and ${code('??')}, are one hold and two taps.`,
      ],
      statements: [
        { key: 'N1', hand: 'left' },
        { key: 'N5', hand: 'left' },
        { key: 'EQUAL', hand: 'left' },
        { key: 'N7', hand: 'right' },
        { key: 'N8', hand: 'right' },
        { key: 'BSLH', hand: 'right' },
        { key: 'COMMA', hand: 'right' },
        { key: 'DOT', hand: 'right' },
        { key: 'FSLH', hand: 'right' },
      ],
      exercises: [
        {
          id: 'code-condition',
          kind: 'text',
          ask: 'Type the line',
          expected: 'if (name !== "" && !isSaving) {',
        },
        {
          id: 'code-fallback',
          kind: 'text',
          ask: 'Type the line',
          expected: "const city = user?.address?.city ?? 'unknown';",
        },
        {
          id: 'code-total',
          kind: 'text',
          ask: 'Type the line',
          expected: 'total += price * (1 - discount / 100);',
        },
        {
          id: 'code-range',
          kind: 'text',
          ask: 'Type the line',
          expected: 'const isOutside = x < 0 || x >= MAX_WIDTH;',
        },
      ],
    },
    {
      heading: 'Styles, commands and patterns',
      text: [
        words`The rest of the number row with Shift: ${code('#')} for a colour, ${code('%')} for a width, ${code('@')} for a rule or a package, ${code('^')} and ${code('$')} for a pattern.`,
        words`${'BSLH'} is in the row above home, right of ${'P'}. Alone it is the backslash, with the left Shift the pipe.`,
      ],
      statements: [
        { key: 'BSLH', hand: 'right', finger: 'pinky', place: 'row above home' },
        { key: 'P', hand: 'right', finger: 'pinky', place: 'row above home' },
      ],
      exercises: [
        {
          id: 'code-css',
          kind: 'text',
          ask: 'Type the rule',
          expected: lines('.card > h2 {', '  color: #16212b;', '  width: calc(100% - 2 * var(--gap));', '}'),
        },
        {
          id: 'code-media',
          kind: 'text',
          ask: 'Type the line',
          expected: '@media (min-width: 48rem) {',
        },
        {
          id: 'code-shell',
          kind: 'text',
          ask: 'Type the two commands',
          expected: lines('npm run build && npm test', 'git log --oneline | head -5 > ~/log.txt'),
        },
        {
          id: 'code-pattern',
          kind: 'text',
          ask: 'Type the pattern',
          expected: String.raw`const isDate = /^\d{4}-\d{2}$/.test(value);`,
        },
      ],
    },
    {
      heading: 'A whole piece',
      text: [
        words`Two pieces as you would write them at work. Type the spaces at the start of a line with ${'SPACE'}, and end each line with ${'ENTER'}.`,
      ],
      exercises: [
        {
          id: 'code-component',
          kind: 'text',
          ask: 'Type the component',
          expected: lines(
            'export function Price({ value }: PriceProps) {',
            '  const text = `$${value.toFixed(2)}`;',
            '  return <strong className="price">{text}</strong>;',
            '}',
          ),
        },
        {
          id: 'code-fetch',
          kind: 'text',
          ask: 'Type the function',
          expected: lines(
            'async function loadUser(id: number) {',
            '  const response = await fetch(`/api/users/${id}`);',
            '  if (!response.ok) {',
            "    throw new Error('User not found');",
            '  }',
            '  return response.json();',
            '}',
          ),
        },
      ],
    },
  ],
};
