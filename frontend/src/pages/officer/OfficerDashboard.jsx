import { useEffect, useState } from 'react';
import { Activity, BarChart3, MapPin, MonitorCheck, Sprout } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RoleDashboardShell } from '../../components/common/RoleDashboardShell';
import { fetchCentres } from '../../services/centreService';

export function OfficerDashboard() {
  const { t } = useTranslation();
  const [centres, setCentres] = useState([]);

  useEffect(() => {
    let active = true;
    fetchCentres({ includeInactive: true })
      .then((list) => {
        if (active) setCentres(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const centresDirectory = centres.length > 0 && (
    <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
      <h2 className="text-base font-semibold text-stone-900">
        {t('dashboard.officer.card1Title')} ({centres.length})
      </h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {centres.map((centre) => (
          <div key={centre._id} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded bg-white px-2 py-0.5 text-[11px] font-bold text-stone-700 ring-1 ring-stone-200">
                {centre.code}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  centre.isActive
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-stone-200 text-stone-700'
                }`}
              >
                {centre.isActive ? t('centres.active') : t('centres.inactive')}
              </span>
            </div>
            <h3 className="mt-2 text-sm font-bold text-stone-900">{centre.name}</h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
              <MapPin className="h-3.5 w-3.5 text-emerald-700" />
              {centre.district}, {centre.state}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1">
              {(centre.supportedCrops || []).map((crop) => (
                <span
                  key={crop}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200"
                >
                  <Sprout className="h-2.5 w-2.5" />
                  {crop}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <RoleDashboardShell
      roleKey="officer"
      cards={[
        {
          icon: Activity,
          titleKey: 'dashboard.officer.card3Title',
          descKey: 'dashboard.officer.card3Desc',
          actionKey: 'dashboard.officer.card3Action',
          to: '/officer/queue',
        },
        {
          icon: MonitorCheck,
          titleKey: 'dashboard.officer.card1Title',
          descKey: 'dashboard.officer.card1Desc',
        },
        {
          icon: BarChart3,
          titleKey: 'dashboard.officer.card2Title',
          descKey: 'dashboard.officer.card2Desc',
        },
      ]}
      extraContent={centresDirectory}
    />
  );
}
