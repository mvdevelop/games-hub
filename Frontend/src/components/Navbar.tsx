import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiGamepad, GiHouse, GiFire, GiLightBulb, GiDuel, GiTrophy } from 'react-icons/gi';
import { FaMagnifyingGlass, FaUser, FaRightFromBracket, FaCircleDown } from 'react-icons/fa6';
import { GiCrown } from 'react-icons/gi';
import { useAuth } from '../contexts/AuthContext';
import ThemeLanguageControls from './ThemeLanguageControls';

interface NavLink {
  name: string;
  path: string;
  icon: React.ReactNode;
}

const Navbar: React.FC = () => {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const userMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setIsMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const closeMenus = (event: MouseEvent) => {
      const target = event.target as Node;
      if (userMenuRef.current && !userMenuRef.current.contains(target)) setUserMenuOpen(false);
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setUserMenuOpen(false);
      setIsMenuOpen(false);
    };

    document.addEventListener('mousedown', closeMenus);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', closeMenus);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const isActive = (path: string) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/detonados?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  // 5 itens — navegação enxuta (perfil/ranking acessados pelo menu do usuário;
  // notícias/games/fórum entram pela Home como atalhos)
  const navLinks: NavLink[] = [
    { name: t('nav.home'), path: '/', icon: <GiHouse size={20} /> },
    { name: t('nav.walkthroughs'), path: '/detonados', icon: <GiFire size={20} /> },
    { name: t('nav.quiz'), path: '/quiz', icon: <GiLightBulb size={20} /> },
    { name: t('nav.battles'), path: '/battles', icon: <GiDuel size={20} /> },
    { name: t('nav.ranking'), path: '/ranking', icon: <GiTrophy size={20} /> },
  ];

  const handleLogout = async (): Promise<void> => {
    setUserMenuOpen(false);
    await logout();
    navigate('/');
  };

  const userChip = user ? (
    <div ref={userMenuRef} className="relative">
      <button
        type="button"
        onClick={() => setUserMenuOpen((v) => !v)}
        className="flex min-h-11 items-center gap-2 rounded-full border border-gh-border bg-gh-surface-raised px-3 py-1.5 text-sm transition-colors hover:border-gh-primary/60"
        aria-haspopup="menu"
        aria-expanded={userMenuOpen}
        aria-label={`${t('nav.userMenu')} ${user.displayName}`}
      >
        <GiCrown size={16} className="text-yellow-400" />
        <span className="max-w-24 truncate text-gh-text">{user.displayName}</span>
        <span className="rounded-full bg-gh-primary-muted px-2 py-0.5 text-xs font-semibold text-gh-primary">
          {user.points.toLocaleString()} {t('nav.points')}
        </span>
      </button>

      {userMenuOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-56 rounded-gh-lg border border-gh-border bg-gh-surface p-2 shadow-xl"
        >
          <div className="border-b border-gh-border px-3 py-2">
            <p className="truncate font-semibold text-gh-text">{user.username}</p>
            <p className="text-xs text-gh-text-muted">
              {t('nav.level')} {user.level} · {user.xp.toLocaleString()} {t('nav.xp')}
            </p>
          </div>
          <Link
            to="/profile"
            role="menuitem"
            className="mt-1 flex min-h-11 items-center gap-2 rounded-gh-md px-3 py-2 text-sm text-gh-text-muted hover:bg-gh-surface-raised hover:text-gh-text"
            onClick={() => setUserMenuOpen(false)}
          >
            <FaUser size={14} /> {t('nav.profile')}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => void handleLogout()}
            className="flex min-h-11 w-full items-center gap-2 rounded-gh-md px-3 py-2 text-sm text-gh-text-muted hover:bg-gh-surface-raised hover:text-gh-text"
          >
            <FaRightFromBracket size={14} /> {t('nav.logout')}
          </button>
        </div>
      )}
    </div>
  ) : (
    <div className="flex items-center gap-2">
      <Link
        to="/login"
        className="hidden rounded-lg px-3 py-1.5 text-sm text-zinc-700 dark:text-zinc-300 transition-colors hover:text-zinc-900 dark:hover:text-white sm:block"
      >
        {t('nav.login')}
      </Link>
      <Link
        to="/register"
        className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-1.5 text-sm font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
      >
        {t('nav.register')}
      </Link>
    </div>
  );

  return (
    <nav className="fixed top-0 w-full border-b border-zinc-300 dark:border-zinc-800 bg-zinc-50/95 dark:bg-zinc-950/95 backdrop-blur-md z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2" aria-label="Games-Hub — Home">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500">
              <GiGamepad className="text-zinc-900 dark:text-white" size={24} />
            </div>
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-2xl font-bold text-transparent">
              Games-Hub
            </span>
          </Link>

          {/* Desktop Navigation (5 itens) */}
          <div className="hidden items-center space-x-5 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`relative flex min-h-11 items-center space-x-2 text-sm transition-colors hover:text-gh-text ${isActive(link.path) ? 'font-bold text-gh-primary' : 'text-gh-text-muted'}`}
                aria-current={isActive(link.path) ? 'page' : undefined}
              >
                {link.icon}
                <span className="text-sm">{link.name}</span>
              </Link>
            ))}
          </div>

          {/* Busca (desktop) + controles de tema/idioma + usuário */}
          <div className="hidden items-center space-x-4 md:flex">
            <form onSubmit={handleSearch} className="relative w-56">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('nav.searchPlaceholder')}
                aria-label={t('nav.search')}
                className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 py-2 pl-9 pr-3 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <FaMagnifyingGlass className="absolute left-2.5 top-2 text-zinc-600 dark:text-zinc-400" size={14} />
            </form>
            <ThemeLanguageControls />
            {userChip}
          </div>

          {/* Botão mobile */}
          <button
            type="button"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-gh-md text-gh-text-muted transition-colors hover:bg-gh-surface-raised hover:text-gh-text lg:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Alternar menu"
            aria-controls="mobile-navigation"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <FaCircleDown size={24} /> : <GiGamepad size={26} />}
          </button>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div id="mobile-navigation" className="mt-4 space-y-3 rounded-lg border border-gh-border bg-gh-surface p-4 lg:hidden">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`flex min-h-11 items-center space-x-3 rounded-gh-md px-3 py-2 transition hover:bg-gh-surface-raised hover:text-gh-text ${isActive(link.path) ? 'bg-gh-primary-muted font-semibold text-gh-primary' : 'text-gh-text-muted'}`}
                onClick={() => setIsMenuOpen(false)}
                aria-current={isActive(link.path) ? 'page' : undefined}
              >
                {link.icon}
                <span>{link.name}</span>
              </Link>
            ))}
            <div className="border-t border-zinc-400 dark:border-zinc-700 pt-3">
              <ThemeLanguageControls align="left" />
            </div>
            <form onSubmit={handleSearch} className="relative border-t border-zinc-400 dark:border-zinc-700 pt-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('nav.searchPlaceholder')}
                aria-label={t('nav.search')}
                className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 py-2 pl-9 pr-3 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <FaMagnifyingGlass className="absolute left-3 top-2 text-zinc-600 dark:text-zinc-400" size={14} />
              <button
                type="submit"
                className="mt-2 w-full rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 py-2 text-sm font-semibold text-zinc-900 dark:text-white"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.search')}
              </button>
            </form>
            <div className="border-t border-zinc-400 dark:border-zinc-700 pt-3">{userChip}</div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
