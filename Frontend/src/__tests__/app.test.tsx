import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import App from '../App';

describe('App (baseline)', () => {
  it('renders the Games-Hub home with modules', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getAllByText('Games-Hub').length).toBeGreaterThan(0);
    expect(screen.getByText('Ver detonados')).toBeInTheDocument();
    expect(screen.getAllByText('em breve').length).toBeGreaterThan(0);
  });

  it('navigates to /detonados and shows the walkthrough list', async () => {
    // fetch de /games-content/*.md não existe no jsdom → fallback vazio (aceitável)
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('no fetch in jsdom')));

    render(
      <MemoryRouter initialEntries={['/detonados']}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByText('Detonado Completo: Naruto Ultimate Ninja 1 (PS2)')).toBeInTheDocument();
    expect(
      screen.getByText('Detonado Completo: Naruto Ultimate Ninja 2 (PS2)')
    ).toBeInTheDocument();
  });
});
