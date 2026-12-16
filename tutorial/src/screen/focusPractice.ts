const TAKES_KEYBOARD = [
  '[data-first-focus]',
  'textarea',
  '[contenteditable="true"]',
  '[tabindex="0"]',
].join(', ');

/** Focuses what takes the keyboard: a field, an editor or, while paused, the Continue button. */
export function focusPractice(area: HTMLElement | null) {
  const candidates = [...(area?.querySelectorAll<HTMLElement>(TAKES_KEYBOARD) ?? [])];
  const target = candidates.find((element) => !element.closest('[inert] *'));
  // Chrome's own scrolling centres the target, which can push the ask out of the window.
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: 'nearest' });
}
