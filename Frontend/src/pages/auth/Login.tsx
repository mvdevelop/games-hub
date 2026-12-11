import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { GiSpy } from 'react-icons/gi';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 6) {
      toast.warning(t('auth.msgMinEmailPass'));
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password);
      toast.success(t('auth.msgWelcome'));
      navigate(from ?? '/', { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('auth.msgLoginFail'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fade-in mx-auto max-w-md">
      <div className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-8">
        <div className="mb-6 text-center">
          <GiSpy size={40} className="mx-auto mb-3 text-blue-400" />
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">{t('auth.loginTitle')}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t('auth.loginSub')}</p>
        </div>

        <form
          onSubmit={(e) => {
            void submit(e);
          }}
          className="space-y-4"
          noValidate
        >
          <div>
            <label htmlFor="login-email" className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">
              {t('auth.email')}
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-4 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">
              {t('auth.password')}
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              minLength={6}
              className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-4 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? t('auth.loginBusy') : t('auth.login')}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-600 dark:text-zinc-400">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-blue-400 underline-offset-4 hover:underline">
            {t('auth.registerCta')}
          </Link>
        </p>
      </div>
    </div>
  );
}
