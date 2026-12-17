import type { FullScreen } from './useFullScreen.ts';

export function FullScreenButton({ fullScreen }: { fullScreen: FullScreen }) {
  return (
    <button
      type="button"
      className="button-secondary"
      // Keeps the focus in the exercise, so that a click here does not pause it.
      onMouseDown={(event) => event.preventDefault()}
      onClick={fullScreen.toggle}
    >
      {fullScreen.isOn ? 'Leave full screen' : 'Full screen'}
    </button>
  );
}
