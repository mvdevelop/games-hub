import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { GiSpy } from 'react-icons/gi';
import { useAuth } from '../../contexts/AuthContext';

export default function Register() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (username.trim().length < 3) {
      toast.warning(t('auth.msgUsernameLen'));
      return;
    }
    if (password.length < 8) {
      toast.warning(t('auth.msgPassLen'));
      return;
    }
    setBusy(true);
    try {
      await register({
        username: username.trim(),
        displayName: displayName.trim() || undefined,
        email: email.trim(),
        password,
      });
      toast.success(t('auth.msgAccountCreated'));
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('auth.msgRegisterFail'));
    } finally {
      setBusy(false);
    }
  };

  const field =
    'w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-4 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="fade-in mx-auto max-w-md">
      <div className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-8">
        <div className="mb-6 text-center">
          <GiSpy size={40} className="mx-auto mb-3 text-cyan-400" />
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">{t('auth.regTitle')}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t('auth.regSub')}</p>
        </div>

        <form
          onSubmit={(e) => {
            void submit(e);
          }}
          className="space-y-4"
          noValidate
        >
          <div>
            <label htmlFor="reg-username" className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">
              {t('auth.username')}
            </label>
            <input
              id="reg-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              minLength={3}
              maxLength={30}
              pattern="[a-z0-9_]+"
              title="Minúsculas, números e _"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="reg-display" className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">
              {t('auth.displayName')} <span className="text-zinc-500">{t('auth.optional')}</span>
            </label>
            <input
              id="reg-display"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={60}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="reg-email" className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">
              {t('auth.email')}
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className={field}
            />
          </div>
          <div>
            <label htmlFor="reg-password" className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">
              {t('auth.password')} <span className="text-zinc-500">{t('auth.passwordMin')}</span>
            </label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
              className={field}
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? t('auth.registerBusy') : t('auth.register')}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-600 dark:text-zinc-400">
          {t('auth.haveAccount')}{' '}
          <Link to="/login" className="text-blue-400 underline-offset-4 hover:underline">
            {t('auth.loginCta')}
          </Link>
        </p>
      </div>
    </div>
  );
}
