import { ArrowRight, BadgeCheck, Globe, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import heroMandiImg from '../../assets/hero-mandi.jpg';
import centreBannerImg from '../../assets/centre-banner.jpg';

export function RoleDashboardShell({ roleKey, cards, extraContent = null }) {
  const { t } = useTranslation();
  const { user } = useAuth();

  const bannerImage = roleKey === 'admin' ? centreBannerImg : heroMandiImg;
  const locationParts = [user?.village, user?.district, user?.state].filter(Boolean);
  const formattedLocation =
    locationParts.length > 0 ? locationParts.join(', ') : t('dashboard.notProvided');

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/20 bg-emerald-950 text-white shadow-md">
        <img
          src={bannerImage}
          alt={t(`dashboard.${roleKey}.title`)}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-900/80 to-emerald-950/45" />

        <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-9">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-800/60 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-100 backdrop-blur-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
              {t('dashboard.signedInAs')}: {t(`roles.${user.role}`)}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
              {t('dashboard.welcome', { name: user.name })}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-emerald-100 sm:text-base">
              {t(`dashboard.${roleKey}.subtitle`)}
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
            <p className="text-xs font-medium uppercase tracking-wider text-amber-200">
              {t(`dashboard.${roleKey}.title`)}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-white">
              <BadgeCheck className="h-4 w-4 text-emerald-300" />
              JWT Protected Session
            </p>
          </div>
        </div>
      </section>

      <section
        className={`grid gap-5 ${
          cards.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
        }`}
      >
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.titleKey}
              className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-700 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-semibold text-stone-900">{t(card.titleKey)}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{t(card.descKey)}</p>
              </div>

              {card.to && (
                <div className="mt-5">
                  <Link
                    to={card.to}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800"
                  >
                    <span>{t(card.actionKey)}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}

              {!card.to && card.actionKey && (
                <div className="mt-5">
                  <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                    {t(card.actionKey)}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {extraContent}

      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-stone-900">{t('dashboard.accountDetails')}</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-stone-100 bg-stone-50 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <Mail className="h-3.5 w-3.5 text-emerald-700" />
              {t('dashboard.email')}
            </dt>
            <dd className="mt-1 truncate text-sm font-semibold text-stone-800">{user.email}</dd>
          </div>
          <div className="rounded-xl border border-stone-100 bg-stone-50 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <Phone className="h-3.5 w-3.5 text-emerald-700" />
              {t('dashboard.phone')}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-stone-800">
              {user.phone || t('dashboard.notProvided')}
            </dd>
          </div>
          <div className="rounded-xl border border-stone-100 bg-stone-50 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <MapPin className="h-3.5 w-3.5 text-emerald-700" />
              {t('dashboard.location')}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-stone-800">{formattedLocation}</dd>
          </div>
          <div className="rounded-xl border border-stone-100 bg-stone-50 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <Globe className="h-3.5 w-3.5 text-emerald-700" />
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
