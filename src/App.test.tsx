import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

describe('App', () => {
  it('renders the dashboard heading and search controls', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /city/iu })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /metric/iu })).toBeChecked();
    expect(screen.getByRole('button', { name: /search/iu })).toBeInTheDocument();
  });

  it('keeps the city input controlled and shows the submitted city in the results area', async () => {
    const user = userEvent.setup();
    render(<App />);

    const cityInput = screen.getByRole('textbox', { name: /city/iu });
    await user.type(cityInput, 'Berlin');
    expect(cityInput).toHaveValue('Berlin');

    await user.click(screen.getByRole('radio', { name: /imperial/iu }));
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText(/units:\s*imperial/iu)).toBeInTheDocument();
  });
});
