import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import App from '../App';
import { AuthProvider } from '../contexts/AuthContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import '../i18n';

/**
 * Wrapper que replica a árvore real do main.tsx (providers + i18n).
 * O App usa useAuth/useTheme/useTranslation, então precisa dos providers.
 */
function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
}

// fetch não existe no jsdom → detonados caem no fallback estático
beforeAll(() => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('no fetch in jsdom')));
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe('App (baseline)', () => {
  it('renders the Games-Hub home with modules', () => {
    renderApp('/');
    expect(screen.getAllByText('Games-Hub').length).toBeGreaterThan(0);
    expect(screen.getByText('Ver detonados')).toBeInTheDocument();
  });

  it('navigates to /detonados and shows the walkthrough list', async () => {
    renderApp('/detonados');
    expect(await screen.findByText('Detonado Completo: Naruto Ultimate Ninja 1 (PS2)')).toBeInTheDocument();
    expect(
      screen.getByText('Detonado Completo: Naruto Ultimate Ninja 2 (PS2)'),
    ).toBeInTheDocument();
  });
});
