import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Lock, Mail, Sprout } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHomePath } from '../../context/AuthContext';
import { extractApiError } from '../../services/api';
import authHarvestImg from '../../assets/auth-harvest.jpg';

const DEMO_ACCOUNTS = [
  { role: 'farmer', email: 'farmer@kisanque.in', password: 'Farmer@123' },
  { role: 'admin', email: 'admin@kisanque.gov.in', password: 'Admin@123' },
  { role: 'officer', email: 'officer@kisanque.gov.in', password: 'Officer@123' },
];

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      const loggedInUser = await login(form);
      navigate(getRoleHomePath(loggedInUser.role), { replace: true });
    } catch (error) {
      const { message } = extractApiError(error);
      setErrorMessage(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 items-center py-4">
      <div className="grid w-full overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-lg lg:grid-cols-12">
        <div className="relative hidden flex-col justify-end overflow-hidden bg-emerald-950 p-8 text-white lg:col-span-5 lg:flex">
          <img
            src={authHarvestImg}
            alt={t('app.name')}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/75 to-emerald-900/20" />

          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/40 backdrop-blur-xs">
              <Sprout className="h-3.5 w-3.5" />
              {t('app.badge')}
            </span>
            <h2 className="text-2xl font-bold leading-snug">{t('auth.heroHeading')}</h2>
            <p className="text-sm leading-relaxed text-emerald-100">{t('auth.heroDesc')}</p>

            <ul className="space-y-2 pt-2 text-xs text-emerald-50">
              {['auth.highlight1', 'auth.highlight2', 'auth.highlight3'].map((key) => (
                <li key={key} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mb-6">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 lg:hidden">
              <Sprout className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 lg:mt-0">
              {t('auth.loginTitle')}
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">{t('auth.loginSubtitle')}</p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-stone-700">
                {t('auth.email')}
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder={t('auth.emailPlaceholder')}
                  className="w-full rounded-xl border border-stone-300 py-2.5 pl-10 pr-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-stone-700">
                {t('auth.password')}
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder={t('auth.passwordPlaceholder')}
                  className="w-full rounded-xl border border-stone-300 py-2.5 pl-10 pr-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? t('auth.signingIn') : t('auth.signInButton')}
            </button>
          </form>

          <div className="mt-5 rounded-xl border border-stone-200 bg-stone-50 p-3.5">
            <p className="text-xs font-medium text-stone-600">{t('auth.quickDemo')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.role}
                  type="button"
                  onClick={() => setForm({ email: demo.email, password: demo.password })}
                  className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
                >
                  {t(`roles.${demo.role}`)}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-stone-500">{t('auth.roleNote')}</p>

          <div className="mt-5 border-t border-stone-100 pt-5 text-center text-sm text-stone-600">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="font-semibold text-emerald-700 hover:text-emerald-800">
              {t('auth.registerLink')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
