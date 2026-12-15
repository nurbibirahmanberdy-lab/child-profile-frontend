import type { ReactNode } from 'react';
import type { AsyncStatus } from '../types';
import { Button } from './Button';
import { Spinner } from './Spinner';

interface StatusViewProps {
  status: AsyncStatus;
  error: string | null;
  /** True when there is nothing to show even though loading succeeded. */
  isEmpty?: boolean;
  emptyMessage?: string;
  /** Called when the user presses "Retry". */
  onRetry?: () => void;
  children: ReactNode;
}

/**
 * One place that renders the four asynchronous states
 * (idle/loading, error, empty, success) so every page behaves the same way.
 * Stale data stays visible while a refresh is running or has failed.
 */
export function StatusView({ status, error, isEmpty = false, emptyMessage = 'Nothing here yet.', onRetry, children }: StatusViewProps) {
  if ((status === 'idle' || status === 'loading') && isEmpty) return <Spinner />;

  return (
    <>
      {status === 'failed' ? (
        <div className="alert alert-error" role="alert">
          <span>{error ?? 'Something went wrong.'}</span>
          {onRetry ? (
            <Button variant="secondary" onClick={onRetry}>
              Retry
            </Button>
          ) : null}
        </div>
      ) : null}
      {status === 'succeeded' && isEmpty ? <p className="muted">{emptyMessage}</p> : null}
      {!isEmpty ? children : null}
    </>
  );
}
