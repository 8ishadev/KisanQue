import { useState } from 'react';
import {
  BadgeCheck,
  Building2,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  Scale,
  Sprout,
  Ticket,
  XCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

const STATUS_BADGE_MAP = {
  booked: 'bg-amber-100 text-amber-800 ring-amber-200',
  checked_in: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  in_queue: 'bg-sky-100 text-sky-800 ring-sky-200',
  called: 'bg-indigo-100 text-indigo-800 ring-indigo-200',
  completed: 'bg-emerald-700 text-white ring-emerald-700',
  cancelled: 'bg-stone-200 text-stone-600 ring-stone-300',
};

export function QrTicketCard({ booking, onCancel, cancellingId }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(booking.tokenNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-HTTPS context
    }
  };

  const badgeStyle =
    STATUS_BADGE_MAP[booking.queueStatus] || 'bg-stone-100 text-stone-700 ring-stone-200';
  const canCancel =
    typeof onCancel === 'function' && !booking.isVerified && booking.queueStatus === 'booked';

  return (
    <article className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-600 px-5 py-3.5 text-white">
        <div className="flex items-center gap-2">
          <Ticket className="h-4 w-4 text-amber-300" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
            {t('bookings.passTitle')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyToken}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-mono text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/25"
          >
            <span>{booking.tokenNumber}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-amber-300" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-emerald-200" />
            )}
          </button>

          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${badgeStyle}`}
          >
            {t(`bookings.status.${booking.queueStatus}`)}
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-12">
        <div className="space-y-4 p-5 sm:p-6 md:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-bold uppercase text-stone-700">
                {booking.centre?.code || 'CENTRE'}
              </span>
              <h3 className="mt-1 flex items-center gap-2 text-lg font-bold text-stone-900">
                <Building2 className="h-4 w-4 text-emerald-700" />
                <span>{booking.centre?.name || t('bookings.centreFallback')}</span>
              </h3>
              {booking.centre?.district && (
                <p className="text-xs text-stone-500">
                  {booking.centre.address} ({booking.centre.district}, {booking.centre.state})
                </p>
              )}
            </div>

            {booking.queuePosition && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-center">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  {t('bookings.queuePos')}
                </p>
                <p className="text-xl font-extrabold text-emerald-900">#{booking.queuePosition}</p>
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-stone-100 bg-stone-50 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500">
                <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                {t('bookings.slotDate')}
              </p>
              <p className="mt-1 text-sm font-bold text-stone-900">{booking.slot?.date || '—'}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-stone-600">
                <Clock className="h-3 w-3 text-emerald-700" />
                {booking.slot?.startTime} – {booking.slot?.endTime}
              </p>
            </div>

            <div className="rounded-2xl border border-stone-100 bg-stone-50 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500">
                <Sprout className="h-3.5 w-3.5 text-emerald-700" />
                {t('bookings.cropDetails')}
              </p>
              <p className="mt-1 text-sm font-bold text-stone-900">{booking.cropName}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-stone-600">
                <Scale className="h-3 w-3 text-emerald-700" />
                {booking.expectedQuantityKg} kg
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
            {booking.isVerified ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <BadgeCheck className="h-4 w-4" />
                {t('bookings.verifiedOn', {
                  date: new Date(booking.verifiedAt).toLocaleString(),
                })}
              </span>
            ) : (
              <span className="text-xs text-stone-500">{t('bookings.presentQrHint')}</span>
            )}

            {canCancel && (
              <button
                type="button"
                disabled={cancellingId === booking._id}
                onClick={() => onCancel(booking._id)}
                className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>{t('bookings.cancelBtn')}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-t border-dashed border-stone-200 bg-stone-50/70 p-5 md:col-span-4 md:border-l md:border-t-0">
          <div className="rounded-2xl border border-stone-200 bg-white p-2.5 shadow-xs">
            <img
              src={booking.qrCodeData}
              alt={booking.tokenNumber}
              className="h-36 w-36 object-contain"
            />
          </div>
          <p className="mt-2 font-mono text-xs font-bold text-stone-700">{booking.tokenNumber}</p>
          <a
            href={booking.qrCodeData}
            download={`${booking.tokenNumber}.png`}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-2xs transition hover:bg-emerald-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t('bookings.downloadQr')}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
