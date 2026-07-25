import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AppProviders } from '../../components/AppProviders.tsx';
import { DetailPage } from './DetailPage.tsx';

function renderAt(url: string) {
  window.history.pushState({}, '', url);
  return render(
    <AppProviders>
      <DetailPage />
    </AppProviders>
  );
}

afterEach(cleanup);

describe('DetailPage id handling (reads id from query param)', () => {
  it('shows "No task selected" when the id query param is missing', () => {
    renderAt('/todo.html');
    expect(screen.getByText('No task selected')).toBeInTheDocument();
  });

  it('shows "Invalid task link" when the id is malformed', () => {
    renderAt('/todo.html?id=not-a-real-id');
    expect(screen.getByText('Invalid task link')).toBeInTheDocument();
  });

  it('provides a back link to the list page', () => {
    renderAt('/todo.html');
    expect(
      screen.getByRole('button', { name: /back to all tasks/i })
    ).toBeInTheDocument();
  });
});
