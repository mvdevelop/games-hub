import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ErrorBoundary from '../../components/ErrorBoundary';

const Boom = (): null => {
  throw new Error('boom de teste');
};

describe('ErrorBoundary', () => {
  it('recupera de um throw e mostra a tela de erro', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    spy.mockRestore();

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Algo deu errado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /tentar novamente/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /recarregar/i })).toBeInTheDocument();
  });

  it('renderiza children normalmente quando não há erro', () => {
    render(
      <ErrorBoundary>
        <p>conteúdo saudável</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('conteúdo saudável')).toBeInTheDocument();
  });
});
