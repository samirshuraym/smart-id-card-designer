import { fireEvent, render, screen } from '@testing-library/react';
import App from '../App';

describe('first-run flow', () => {
  it('shows the privacy notice, then setup, then the application', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /your data stays on this device/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /i understand/i }));
    expect(screen.getByRole('heading', { name: /set up your organization/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /finish setup/i }));
    expect(screen.getByRole('heading', { name: /welcome/i })).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });
});
