import { BadgeCheck, Mail, MapPin, Phone, ShieldCheck, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';

export function RoleDashboardShell({ roleKey, cards }) {
  const { t } = useTranslation();
  const { user } = useAuth();

  const locationParts = [user?.village, user?.district, user?.state].filter(Boolean);
  const formattedLocation = locationParts.length > 0 ? locationParts.join(', ') : t('dashboard.notProvided');

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-800 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-50">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('dashboard.signedInAs')}: {t(`roles.${user.role}`)}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {t('dashboard.welcome', { name: user.name })}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-emerald-100">
              {t(`dashboard.${roleKey}.subtitle`)}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-3 text-right backdrop-blur-xs">
            <p className="text-xs uppercase tracking-wider text-emerald-100">
              {t(`dashboard.${roleKey}.title`)}
            </p>
            <p className="mt-0.5 flex items-center justify-end gap-1.5 text-sm font-semibold">
              <BadgeCheck className="h-4 w-4 text-emerald-200" />
              JWT Protected Session
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.titleKey}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:border-emerald-300"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-stone-900">{t(card.titleKey)}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{t(card.descKey)}</p>
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-stone-900">{t('dashboard.accountDetails')}</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-stone-50 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <Mail className="h-3.5 w-3.5" />
              {t('dashboard.email')}
            </dt>
            <dd className="mt-1 truncate text-sm font-semibold text-stone-800">{user.email}</dd>
          </div>
          <div className="rounded-xl bg-stone-50 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <Phone className="h-3.5 w-3.5" />
              {t('dashboard.phone')}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-stone-800">
              {user.phone || t('dashboard.notProvided')}
            </dd>
          </div>
          <div className="rounded-xl bg-stone-50 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <MapPin className="h-3.5 w-3.5" />
              {t('dashboard.location')}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-stone-800">{formattedLocation}</dd>
          </div>
          <div className="rounded-xl bg-stone-50 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <Globe className="h-3.5 w-3.5" />
              {t('dashboard.language')}
            </dt>
            <dd className="mt-1 text-sm font-semibold uppercase text-stone-800">
              {user.preferredLanguage}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
