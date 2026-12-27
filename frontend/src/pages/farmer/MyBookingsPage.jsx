import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, CheckCircle2, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cancelMyBooking, fetchMyBookings } from '../../services/bookingService';
import { extractApiError } from '../../services/api';
import { QrTicketCard } from '../../components/bookings/QrTicketCard';
import heroMandiImg from '../../assets/hero-mandi.jpg';

export function MyBookingsPage() {
  const { t } = useTranslation();

  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const loadBookings = useCallback(async () => {
    try {
      const list = await fetchMyBookings();
      setBookings(list);
    } catch (error) {
      setErrorMessage(extractApiError(error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId) => {
    setErrorMessage('');
    setStatusMessage('');
    setCancellingId(bookingId);
    try {
      const updated = await cancelMyBooking(bookingId);
      setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
      setStatusMessage(t('bookings.cancelledSuccess'));
    } catch (error) {
      setErrorMessage(extractApiError(error).message);
    } finally {
      setCancellingId(null);
    }
  };

  const counts = useMemo(() => {
    return {
      total: bookings.length,
      booked: bookings.filter((b) => b.queueStatus === 'booked').length,
      verified: bookings.filter((b) => b.isVerified).length,
    };
  }, [bookings]);

  const visibleBookings = useMemo(() => {
    if (statusFilter === 'all') return bookings;
    if (statusFilter === 'verified') return bookings.filter((b) => b.isVerified);
    return bookings.filter((b) => b.queueStatus === statusFilter);
  }, [bookings, statusFilter]);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/20 bg-emerald-950 text-white shadow-sm">
        <img
          src={heroMandiImg}
          alt={t('bookings.myTitle')}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-900/85 to-emerald-950/50" />

        <div className="relative z-10 flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t('bookings.myTitle')}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-emerald-100">{t('bookings.mySubtitle')}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] uppercase text-emerald-200">{t('bookings.statTotal')}</p>
              <p className="text-xl font-extrabold">{counts.total}</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] uppercase text-amber-200">{t('bookings.statPending')}</p>
              <p className="text-xl font-extrabold">{counts.booked}</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] uppercase text-emerald-200">{t('bookings.statVerified')}</p>
              <p className="text-xl font-extrabold">{counts.verified}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            ['all', t('bookings.filterAll')],
            ['booked', t('bookings.status.booked')],
            ['verified', t('bookings.statVerified')],
            ['cancelled', t('bookings.status.cancelled')],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === key
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <Link
          to="/farmer/centres"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-800"
        >
          <Building2 className="h-4 w-4" />
          <span>{t('bookings.bookAnotherBtn')}</span>
        </Link>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{statusMessage}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
          {t('common.loading')}
        </div>
      ) : visibleBookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <Ticket className="mx-auto h-10 w-10 text-emerald-600/60" />
          <p className="mt-3 text-base font-semibold text-stone-800">{t('bookings.emptyTitle')}</p>
          <p className="mt-1 text-sm text-stone-500">{t('bookings.emptyDesc')}</p>
          <Link
            to="/farmer/centres"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800"
          >
            <Building2 className="h-4 w-4" />
            <span>{t('dashboard.farmer.card1Action')}</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleBookings.map((booking) => (
            <QrTicketCard
              key={booking._id}
              booking={booking}
              onCancel={handleCancel}
              cancellingId={cancellingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
