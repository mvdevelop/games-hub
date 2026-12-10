import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import App from '../App';

describe('App (baseline)', () => {
  it('renders the Games-Hub placeholder shell', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getAllByText('Games-Hub').length).toBeGreaterThan(0);
    expect(screen.getByText(/em breve/i)).toBeInTheDocument();
  });
});
