import type { Lesson } from './types.ts';
import { code, words } from './words.ts';

export const english: Lesson = {
  id: 'english',
  track: 'writing',
  title: 'English',
  needs: 'shortcuts',
  outcome: 'You can write a message or a review in English without stopping for a key.',
  parts: [
    {
      heading: 'Sentences',
      text: [
        words`Now only write. Hold ${'LSHFT'} with the hand that does not type the capital, and let your thumbs do the spaces and the corrections.`,
        words`Do not hurry. A steady pace with few mistakes is what becomes fast later.`,
      ],
      exercises: [
        {
          id: 'english-capitals',
          kind: 'text',
          ask: 'Type the sentence',
          expected: 'On Monday, Laura and Peter fly from Dublin to Kingston.',
        },
        {
          id: 'english-every-letter',
          kind: 'text',
          ask: 'Every letter once or more',
          expected: 'My quick brown fox jumps over the lazy dog, as it does every day.',
        },
        {
          id: 'english-questions',
          kind: 'text',
          ask: 'Type the two sentences',
          expected: 'Does it work on your machine? Good, then let us ship it!',
        },
      ],
    },
    {
      heading: 'Apostrophes, quotes and dashes',
      text: [
        words`English needs ${'SQT'} all the time: it is beside ${'SEMI'}. The dash is right of ${'P'}. The colon is Shift with ${'SEMI'}, and the double quote is Shift with ${'SQT'}.`,
      ],
      statements: [
        { key: 'SQT', hand: 'right', finger: 'pinky', place: 'home row' },
        { key: 'SEMI', hand: 'right', finger: 'pinky', place: 'home row' },
        { key: 'MINUS', hand: 'right', finger: 'pinky', place: 'row above home' },
        { key: 'P', hand: 'right', finger: 'pinky', place: 'row above home' },
      ],
      exercises: [
        {
          id: 'english-apostrophes',
          kind: 'text',
          ask: 'Type the sentence',
          expected: "It's late, but we're close and I don't want to stop.",
        },
        {
          id: 'english-quotes',
          kind: 'text',
          ask: 'Type the sentence',
          expected: 'The label says "Save", not "Submit": please keep it short.',
        },
        {
          id: 'english-dashes',
          kind: 'text',
          ask: 'Type the sentence',
          expected: 'A well-made, low-contrast button is still a hard-to-read button.',
        },
      ],
    },
    {
      heading: 'Longer texts',
      text: [
        words`Texts like the ones you write at work. The line ends are part of the text: use ${'ENTER'}. If you lose your place, the first wrong letter is marked.`,
      ],
      exercises: [
        {
          id: 'english-message',
          kind: 'text',
          ask: 'Write the message',
          expected: [
            'Hi Anna,',
            '',
            "I've moved the menu to the left and made the text larger.",
            "Could you look at it on your phone? I'll fix the rest tomorrow.",
            '',
            'Thanks!',
          ].join('\n'),
        },
        {
          id: 'english-review',
          kind: 'text',
          ask: 'Write the review',
          expected: [
            'Nice work. Two small things before we merge:',
            '- The list is empty for a second, so it jumps when it loads.',
            '- "Cancel" and "Close" do the same; can we keep only one?',
          ].join('\n'),
        },
        {
          id: 'english-story',
          kind: 'text',
          ask: 'Write the paragraph',
          expected:
            "A new keyboard feels wrong for a week. Your hands know where the keys were, and they " +
            "keep going there. Then one morning you write a whole page, and you notice that you " +
            "haven't thought about your fingers at all.",
        },
      ],
    },
    {
      heading: 'One more for code',
      text: [
        words`Comments and commit messages are writing too. ${code('git commit')} messages start with a type, a colon and a space.`,
      ],
      exercises: [
        {
          id: 'english-commit',
          kind: 'text',
          ask: 'Write the commit message',
          expected: 'fix(menu): close the menu when the page scrolls',
        },
      ],
    },
  ],
};
