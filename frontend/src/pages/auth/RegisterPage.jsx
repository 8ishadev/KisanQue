import { useState } from 'react';
import { CheckCircle2, Sprout, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHomePath } from '../../context/AuthContext';
import { extractApiError } from '../../services/api';
import { SUPPORTED_LANGUAGES } from '../../utils/i18n';
import heroMandiImg from '../../assets/hero-mandi.jpg';

export function RegisterPage() {
  const { t, i18n } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    village: '',
    district: '',
    state: '',
    preferredLanguage: i18n.language || 'en',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'preferredLanguage') {
      i18n.changeLanguage(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      const user = await register(form);
      navigate(getRoleHomePath(user.role), { replace: true });
    } catch (error) {
      const parsed = extractApiError(error);
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20';

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 items-center py-4">
      <div className="grid w-full overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-lg lg:grid-cols-12">
        <div className="relative hidden flex-col justify-end overflow-hidden bg-emerald-950 p-8 text-white lg:col-span-4 lg:flex">
          <img
            src={heroMandiImg}
            alt={t('app.name')}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/80 to-emerald-900/30" />

          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/40">
              <Sprout className="h-3.5 w-3.5" />
              {t('roles.farmer')}
            </span>
            <h2 className="text-xl font-bold leading-snug">{t('auth.heroHeading')}</h2>
            <ul className="space-y-2 text-xs text-emerald-50">
              {['auth.highlight1', 'auth.highlight2', 'auth.highlight3'].map((key) => (
                <li key={key} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-6 sm:p-8 lg:col-span-8">
          <div className="mb-6">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 lg:hidden">
              <UserPlus className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 lg:mt-0">
              {t('auth.registerTitle')}
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">{t('auth.registerSubtitle')}</p>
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-stone-700">
                  {t('auth.name')} *
                </label>
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder={t('auth.namePlaceholder')}
                  className={inputClass}
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-stone-700">
                  {t('auth.phone')}
                </label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder={t('auth.phonePlaceholder')}
                  className={inputClass}
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-stone-700">
                  {t('auth.email')} *
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder={t('auth.emailPlaceholder')}
                  className={inputClass}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-stone-700">
                  {t('auth.password')} *
                </label>
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder={t('auth.passwordPlaceholder')}
                  className={inputClass}
                />
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="reg-village" className="block text-sm font-medium text-stone-700">
                  {t('auth.village')}
                </label>
                <input
                  id="reg-village"
                  name="village"
                  type="text"
                  value={form.village}
                  onChange={handleChange}
                  placeholder={t('auth.villagePlaceholder')}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="reg-district" className="block text-sm font-medium text-stone-700">
                  {t('auth.district')}
                </label>
                <input
                  id="reg-district"
                  name="district"
                  type="text"
                  value={form.district}
                  onChange={handleChange}
                  placeholder={t('auth.districtPlaceholder')}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="reg-state" className="block text-sm font-medium text-stone-700">
                  {t('auth.state')}
                </label>
                <input
                  id="reg-state"
                  name="state"
                  type="text"
                  value={form.state}
                  onChange={handleChange}
                  placeholder={t('auth.statePlaceholder')}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-language" className="block text-sm font-medium text-stone-700">
                {t('auth.preferredLanguage')}
              </label>
              <select
                id="reg-language"
                name="preferredLanguage"
                value={form.preferredLanguage}
                onChange={handleChange}
                className={inputClass}
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeLabel} ({lang.label})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? t('auth.registering') : t('auth.registerButton')}
            </button>
          </form>

          <div className="mt-5 border-t border-stone-100 pt-5 text-center text-sm text-stone-600">
            {t('auth.haveAccount')}{' '}
            <Link to="/login" className="font-semibold text-emerald-700 hover:text-emerald-800">
              {t('auth.loginLink')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
