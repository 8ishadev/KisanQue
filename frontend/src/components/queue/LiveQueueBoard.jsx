import {
  Activity,
  ArrowDown,
  ArrowUp,
  BellRing,
  CheckCircle2,
  Clock,
  Megaphone,
  Radio,
  Scale,
  Sprout,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import centreBannerImg from '../../assets/centre-banner.jpg';

const STATUS_BADGE = {
  checked_in: 'bg-emerald-100 text-emerald-800',
  in_queue: 'bg-sky-100 text-sky-800',
  called: 'bg-amber-100 text-amber-900 ring-1 ring-amber-300',
  completed: 'bg-emerald-700 text-white',
};

export function LiveQueueBoard({
  title,
  subtitle,
  centres,
  selectedCentreId,
  onSelectCentre,
  dateFilter,
  onDateChange,
  queue,
  summary,
  loading,
  connected,
  highlightFarmerId = null,
  isAdmin = false,
  updatingId = null,
  onUpdateQueue = null,
}) {
  const { t } = useTranslation();

  const myActiveEntries = highlightFarmerId
    ? queue.filter(
        (item) =>
          String(item.farmer?._id || item.farmer) === String(highlightFarmerId) &&
          item.queueStatus !== 'completed'
      )
    : [];

  const activeQueueBefore = (myItem) =>
    queue.filter(
      (item) =>
        item.queueStatus !== 'completed' &&
        (item.queuePosition || 9999) < (myItem.queuePosition || 9999)
    ).length;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/15 bg-emerald-950 text-white shadow-sm">
        <img
          src={centreBannerImg}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-900/85 to-emerald-950/55" />
        <div className="relative z-10 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                connected
                  ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                  : 'bg-white/10 text-stone-200'
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${connected ? 'animate-pulse text-emerald-300' : ''}`} />
              <span>{connected ? t('queue.socketLive') : t('queue.socketOffline')}</span>
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-emerald-100">{subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <select
              value={selectedCentreId}
              onChange={(e) => onSelectCentre(e.target.value)}
              className="rounded-xl border border-white/25 bg-white/95 px-3.5 py-2 text-sm font-semibold text-stone-900 focus:outline-none"
            >
              {centres.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => onDateChange(e.target.value)}
              className="rounded-xl border border-white/25 bg-white/95 px-3 py-2 text-xs font-semibold text-stone-800 focus:outline-none"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => onDateChange('')}
                className="rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/25"
              >
                {t('centres.allDates')}
              </button>
            )}
          </div>
        </div>
      </section>

      {myActiveEntries.length > 0 && (
        <section className="grid gap-3 md:grid-cols-2">
          {myActiveEntries.map((myItem) => {
            const ahead = activeQueueBefore(myItem);
            const isCalled = myItem.queueStatus === 'called';
            return (
              <div
                key={myItem._id}
                className={`rounded-2xl border p-5 shadow-xs ${
                  isCalled
                    ? 'border-amber-300 bg-gradient-to-r from-amber-50 to-emerald-50'
                    : 'border-emerald-200 bg-emerald-50/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-900">
                    <BellRing className={`h-4 w-4 ${isCalled ? 'text-amber-600' : 'text-emerald-700'}`} />
                    {myItem.tokenNumber}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      STATUS_BADGE[myItem.queueStatus] || 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {t(`bookings.status.${myItem.queueStatus}`)}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-stone-600">{t('queue.yourPosition')}</p>
                    <p className="text-3xl font-extrabold text-emerald-900">
                      #{myItem.queuePosition || '—'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-stone-600">
                      {isCalled ? t('queue.proceedNow') : t('queue.farmersAhead', { count: ahead })}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-stone-800">
                      {myItem.cropName} • {myItem.expectedQuantityKg} kg
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: t('bookings.status.checked_in'), val: summary?.checkedIn || 0, color: 'text-emerald-800' },
          { label: t('bookings.status.in_queue'), val: summary?.inQueue || 0, color: 'text-sky-800' },
          { label: t('bookings.status.called'), val: summary?.called || 0, color: 'text-amber-700' },
          { label: t('bookings.status.completed'), val: summary?.completed || 0, color: 'text-emerald-700' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
            <p className="text-xs font-medium text-stone-500">{stat.label}</p>
            <p className={`mt-1 text-2xl font-extrabold ${stat.color}`}>{stat.val}</p>
          </div>
        ))}
      </section>

      {summary?.currentlyServing?.length > 0 && (
        <section className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-amber-100/60 to-emerald-50 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-amber-900">
            <Megaphone className="h-5 w-5 text-amber-700" />
            <h2 className="text-base font-bold">{t('queue.nowServing')}</h2>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            {summary.currentlyServing.map((item) => (
              <div
                key={item._id}
                className="flex items-center gap-3 rounded-xl border border-amber-200 bg-white px-4 py-2.5 shadow-2xs"
              >
                <span className="rounded-lg bg-amber-500 px-2.5 py-1 text-sm font-extrabold text-white">
                  #{item.queuePosition || '—'}
                </span>
                <div>
                  <p className="font-mono text-xs font-bold text-stone-900">{item.tokenNumber}</p>
                  <p className="text-xs text-stone-600">
                    {item.farmer?.name} • {item.cropName}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
            <Users className="h-5 w-5 text-emerald-700" />
            <span>{t('queue.boardTitle')}</span>
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500">
            <Activity className="h-3.5 w-3.5 text-emerald-600" />
            {t('queue.activeCount', { count: summary?.totalActive || 0 })}
          </span>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-stone-500">{t('common.loading')}</p>
        ) : queue.length === 0 ? (
          <p className="py-10 text-center text-sm text-stone-500">{t('queue.empty')}</p>
        ) : (
          <div className="mt-4 space-y-3">
            {queue.map((item) => {
              const isMine =
                highlightFarmerId &&
                String(item.farmer?._id || item.farmer) === String(highlightFarmerId);

              return (
                <div
                  key={item._id}
                  className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 transition ${
                    isMine
                      ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500/30'
                      : item.queueStatus === 'called'
                      ? 'border-amber-300 bg-amber-50/50'
                      : 'border-stone-200 bg-stone-50/60'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-900 text-sm font-extrabold text-white">
                      #{item.queuePosition || '—'}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-stone-900">
                          {item.tokenNumber}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            STATUS_BADGE[item.queueStatus] || 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {t(`bookings.status.${item.queueStatus}`)}
                        </span>
                        {isMine && (
                          <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                            {t('queue.youBadge')}
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm font-bold text-stone-900">
                        {item.farmer?.name || t('roles.farmer')}
                        {item.farmer?.village && (
                          <span className="ml-1.5 text-xs font-normal text-stone-500">
                            ({item.farmer.village})
                          </span>
                        )}
                      </p>

                      <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-stone-600">
                        <span className="inline-flex items-center gap-1">
                          <Sprout className="h-3.5 w-3.5 text-emerald-700" />
                          {item.cropName}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Scale className="h-3.5 w-3.5 text-emerald-700" />
                          {item.expectedQuantityKg} kg
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-emerald-700" />
                          {item.slot?.date} ({item.slot?.startTime}–{item.slot?.endTime})
                        </span>
                      </p>
                    </div>
                  </div>

                  {isAdmin && onUpdateQueue && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={updatingId === item._id || (item.queuePosition || 1) <= 1}
                        onClick={() =>
                          onUpdateQueue(item._id, {
                            queuePosition: Math.max(1, (item.queuePosition || 1) - 1),
                          })
                        }
                        title={t('queue.moveUp')}
                        className="rounded-lg border border-stone-200 bg-white p-1.5 text-stone-700 hover:bg-stone-100 disabled:opacity-40"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        disabled={updatingId === item._id}
                        onClick={() =>
                          onUpdateQueue(item._id, {
                            queuePosition: (item.queuePosition || 0) + 1,
                          })
                        }
                        title={t('queue.moveDown')}
                        className="rounded-lg border border-stone-200 bg-white p-1.5 text-stone-700 hover:bg-stone-100 disabled:opacity-40"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>

                      {item.queueStatus !== 'in_queue' && item.queueStatus !== 'completed' && (
                        <button
                          type="button"
                          disabled={updatingId === item._id}
                          onClick={() => onUpdateQueue(item._id, { queueStatus: 'in_queue' })}
                          className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 disabled:opacity-50"
                        >
                          {t('queue.btnInQueue')}
                        </button>
                      )}

                      {item.queueStatus !== 'called' && item.queueStatus !== 'completed' && (
                        <button
                          type="button"
                          disabled={updatingId === item._id}
                          onClick={() => onUpdateQueue(item._id, { queueStatus: 'called' })}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600 disabled:opacity-50"
                        >
                          <Megaphone className="h-3.5 w-3.5" />
                          <span>{t('queue.btnCall')}</span>
                        </button>
                      )}

                      {item.queueStatus !== 'completed' && (
                        <button
                          type="button"
                          disabled={updatingId === item._id}
                          onClick={() => onUpdateQueue(item._id, { queueStatus: 'completed' })}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{t('queue.btnComplete')}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
