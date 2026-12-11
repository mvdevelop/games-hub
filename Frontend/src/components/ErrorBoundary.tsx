/* eslint-disable react/prop-types -- Props validados por TypeScript */
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string | null;
}

/**
 * Cancele o crash de um módulo não derruba a árvore inteira.
 * Em dev, mostra a mensagem; em prod, uma tela limpa com "voltar".
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: null };

  static getDerivedStateFromError(error: unknown): State {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : String(error),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  private readonly reset = (): void => this.setState({ hasError: false, message: null });

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        aria-live="assertive"
        className="mx-auto my-24 max-w-md rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-8 text-center"
      >
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Algo deu errado</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Um erro inesperado impediu a renderização desta seção. Tente recarregar a página.
        </p>
        {import.meta.env.DEV && this.state.message && (
          <pre className="mt-4 overflow-x-auto rounded-lg bg-zinc-50 dark:bg-zinc-950 p-3 text-left text-xs text-red-300">
            {this.state.message}
          </pre>
        )}
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
          >
            Recarregar página
          </button>
          <button
            type="button"
            onClick={this.reset}
            className="rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }
}
