import { LogOut, Sprout } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHomePath } from '../../context/AuthContext';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar() {
  const { t } = useTranslation();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to={isAuthenticated ? getRoleHomePath(user.role) : '/login'}
          className="flex items-center gap-2.5 text-emerald-800 transition hover:text-emerald-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
            <Sprout className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-bold leading-tight tracking-tight text-stone-900">
              {t('app.name')}
            </span>
            <span className="hidden text-xs text-stone-500 sm:block">{t('app.tagline')}</span>
          </div>
        </Link>

        <nav className="flex items-center gap-3">
          <LanguageSwitcher />

          {isAuthenticated ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold leading-tight text-stone-800">{user.name}</p>
                <p className="text-xs font-medium text-emerald-700">{t(`roles.${user.role}`)}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-900"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('nav.logout')}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
              >
                {t('nav.login')}
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-800"
              >
                {t('nav.register')}
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
