import { type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

/**
 * Exige sessão autenticada; senão redireciona para /login
 * guardando a rota de origem.
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24" role="status" aria-label="Verificando sessão">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-400 dark:border-zinc-700 border-t-blue-500" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
