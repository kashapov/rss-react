import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';
import { ThrowErrorButton } from './ThrowErrorButton';

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <p>All good</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('All good')).toBeInTheDocument();
  });

  it('shows fallback UI and logs when a child throws', async () => {
    const user = userEvent.setup();
    render(
      <ErrorBoundary>
        <ThrowErrorButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: /throw test error/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/iu);
    expect(screen.getByText(/test error: error boundary demo/iu)).toBeInTheDocument();
    expect(console.error).toHaveBeenCalled();
  });

  it('can recover with Try again', async () => {
    const user = userEvent.setup();
    render(
      <ErrorBoundary>
        <ThrowErrorButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: /throw test error/iu }));
    await user.click(screen.getByRole('button', { name: /try again/iu }));

    expect(screen.getByRole('button', { name: /throw test error/iu })).toBeInTheDocument();
  });
});
