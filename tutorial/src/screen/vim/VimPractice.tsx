import { Component, Suspense, lazy } from 'react';
import type { ReactNode } from 'react';
import type { VimExercise } from '../../lessons/types.ts';
import type { PracticeProps } from '../practice/props.ts';
import { VimFrame } from './VimFrame.tsx';

export interface VimPracticeProps extends PracticeProps<VimExercise> {
  /** The id of the text that says how to leave. */
  describedBy: string;
  /** The owner asked to see the keys, so the keyboard can light the first one too. */
  onKeysShown: () => void;
}

/** Vim is large and only its own track needs it. */
const VimEditor = lazy(() => import('./VimEditor.tsx'));

class LoadBoundary extends Component<{ failed: ReactNode; children: ReactNode }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override render() {
    return this.state.hasFailed ? this.props.failed : this.props.children;
  }
}

/** The text to reach beside a Vim editor. */
export function VimPractice(props: VimPracticeProps) {
  const { exercise } = props;
  const failed = (
    <p role="alert">
      The Vim editor did not load. Reload the page. If it fails again, run <code>npm ci</code> and{' '}
      <code>npm start</code>.
    </p>
  );
  const opening = (
    <VimFrame exercise={exercise} wanted={<p>Opening the editor</p>} editor={<p>Opening the editor</p>} />
  );
  return (
    <LoadBoundary failed={failed}>
      <Suspense fallback={opening}>
        <VimEditor key={exercise.id} {...props} />
      </Suspense>
    </LoadBoundary>
  );
}
