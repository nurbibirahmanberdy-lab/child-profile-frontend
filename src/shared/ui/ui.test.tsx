import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { StatusView } from './StatusView';

describe('StatusView', () => {
  it('shows a spinner while loading with no data', () => {
    render(<StatusView status="loading" error={null} isEmpty><p>content</p></StatusView>);
    expect(screen.queryByText('content')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows the error and a working Retry button, keeping stale data visible', async () => {
    const onRetry = vi.fn();
    render(<StatusView status="failed" error="Boom" onRetry={onRetry}><p>stale</p></StatusView>);
    expect(screen.getByRole('alert')).toHaveTextContent('Boom');
    expect(screen.getByText('stale')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('shows the empty message after a successful empty load', () => {
    render(<StatusView status="succeeded" error={null} isEmpty emptyMessage="No data"><p>x</p></StatusView>);
    expect(screen.getByText('No data')).toBeInTheDocument();
  });
});
