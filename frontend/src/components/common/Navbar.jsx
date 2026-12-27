import {
  Building2,
  LayoutDashboard,
  LogOut,
  ScanLine,
  Sprout,
  Ticket,
  UserCircle2,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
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

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${
      isActive
        ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/90 bg-white/95 shadow-2xs backdrop-blur">
      <div className="h-1 w-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-amber-500" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          to={isAuthenticated ? getRoleHomePath(user.role) : '/login'}
          className="flex items-center gap-2.5 text-emerald-800 transition hover:text-emerald-700"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-700 to-emerald-600 text-white shadow-sm">
            <Sprout className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-bold leading-tight tracking-tight text-stone-900">
              {t('app.name')}
            </span>
            <span className="hidden text-xs text-stone-500 lg:block">{t('app.tagline')}</span>
          </div>
        </Link>

        {isAuthenticated && (
          <nav className="order-3 flex w-full items-center gap-1.5 overflow-x-auto border-t border-stone-100 pt-2 md:order-2 md:w-auto md:border-0 md:pt-0">
            <NavLink to={getRoleHomePath(user.role)} end className={navLinkClass}>
              <LayoutDashboard className="h-4 w-4" />
              <span>{t('nav.dashboard')}</span>
            </NavLink>

            {user.role === 'farmer' && (
              <>
                <NavLink to="/farmer/centres" className={navLinkClass}>
                  <Building2 className="h-4 w-4" />
                  <span>{t('nav.centres')}</span>
                </NavLink>
                <NavLink to="/farmer/bookings" className={navLinkClass}>
                  <Ticket className="h-4 w-4" />
                  <span>{t('nav.myBookings')}</span>
                </NavLink>
                <NavLink to="/farmer/profile" className={navLinkClass}>
                  <UserCircle2 className="h-4 w-4" />
                  <span>{t('nav.profile')}</span>
                </NavLink>
              </>
            )}

            {user.role === 'admin' && (
              <>
                <NavLink to="/admin/centres" className={navLinkClass}>
                  <Building2 className="h-4 w-4" />
                  <span>{t('nav.manageCentres')}</span>
                </NavLink>
                <NavLink to="/admin/bookings" className={navLinkClass}>
                  <ScanLine className="h-4 w-4" />
                  <span>{t('nav.verifyBookings')}</span>
                </NavLink>
              </>
            )}
          </nav>
        )}

        <div className="order-2 flex items-center gap-2.5 md:order-3">
          <LanguageSwitcher />

          {isAuthenticated ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold leading-tight text-stone-800">{user.name}</p>
                <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {t(`roles.${user.role}`)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-900"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">{t('nav.logout')}</span>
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
        </div>
      </div>
    </header>
  );
}
