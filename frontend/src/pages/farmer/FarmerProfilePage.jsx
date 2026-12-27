import { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, Save, UserCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { fetchFarmerProfile, updateFarmerProfile } from '../../services/profileService';
import { extractApiError } from '../../services/api';
import { SUPPORTED_LANGUAGES } from '../../utils/i18n';
import authHarvestImg from '../../assets/auth-harvest.jpg';

export function FarmerProfilePage() {
  const { t, i18n } = useTranslation();
  const { user, updateSessionUser } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    village: user?.village || '',
    district: user?.district || '',
    state: user?.state || '',
    preferredLanguage: user?.preferredLanguage || 'en',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const profile = await fetchFarmerProfile();
        if (active) {
          setForm({
            name: profile.name || '',
            phone: profile.phone || '',
            village: profile.village || '',
            district: profile.district || '',
            state: profile.state || '',
            preferredLanguage: profile.preferredLanguage || 'en',
          });
        }
      } catch (error) {
        if (active) setErrorMessage(extractApiError(error).message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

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
    setSuccessMessage('');
    setFieldErrors({});
    setSaving(true);

    try {
      const updated = await updateFarmerProfile(form);
      updateSessionUser(updated);
      setSuccessMessage(t('profile.savedSuccess'));
    } catch (error) {
      const parsed = extractApiError(error);
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20';

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-16 text-sm text-stone-600">
        {t('common.loading')}
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
          <div className="relative h-56 overflow-hidden">
            <img
              src={authHarvestImg}
              alt={user?.name}
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-xs">
                <UserCircle2 className="h-3.5 w-3.5" />
                {t('roles.farmer')}
              </span>
              <h2 className="mt-1.5 text-lg font-bold">{form.name || user?.name}</h2>
              <p className="flex items-center gap-1 text-xs text-emerald-100">
                <MapPin className="h-3.5 w-3.5" />
                {[form.village, form.district, form.state].filter(Boolean).join(', ') ||
                  t('dashboard.notProvided')}
              </p>
            </div>
          </div>
          <div className="p-5 text-sm text-stone-600">
            <p className="font-medium text-stone-800">{t('profile.title')}</p>
            <p className="mt-1 text-xs leading-relaxed text-stone-500">{t('profile.subtitle')}</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
          <h1 className="text-xl font-bold text-stone-900">{t('profile.title')}</h1>
          <p className="mt-1 text-sm text-stone-600">{t('profile.subtitle')}</p>

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700">
                {t('profile.emailReadOnly')}
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-stone-200 bg-stone-100 px-3.5 py-2.5 text-sm text-stone-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="block text-sm font-medium text-stone-700">
                  {t('auth.name')} *
                </label>
                <input
                  id="prof-name"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  className={inputClass}
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-sm font-medium text-stone-700">
                  {t('auth.phone')}
                </label>
                <input
                  id="prof-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  className={inputClass}
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="prof-village" className="block text-sm font-medium text-stone-700">
                  {t('auth.village')}
                </label>
                <input
                  id="prof-village"
                  name="village"
                  type="text"
                  value={form.village}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="prof-district" className="block text-sm font-medium text-stone-700">
                  {t('auth.district')}
                </label>
                <input
                  id="prof-district"
                  name="district"
                  type="text"
                  value={form.district}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="prof-state" className="block text-sm font-medium text-stone-700">
                  {t('auth.state')}
                </label>
                <input
                  id="prof-state"
                  name="state"
                  type="text"
                  value={form.state}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-lang" className="block text-sm font-medium text-stone-700">
                {t('auth.preferredLanguage')}
              </label>
              <select
                id="prof-lang"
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

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? t('profile.saving') : t('profile.saveButton')}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
