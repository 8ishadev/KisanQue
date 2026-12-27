import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Scale,
  Search,
  Sprout,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchCentres } from '../../services/centreService';
import { fetchSlots } from '../../services/slotService';
import { createBooking } from '../../services/bookingService';
import { extractApiError } from '../../services/api';
import { QrTicketCard } from '../../components/bookings/QrTicketCard';
import centreBannerImg from '../../assets/centre-banner.jpg';

const QUANTITY_PRESETS = [100, 250, 500, 1000];

export function CentresAndSlotsPage() {
  const { t } = useTranslation();

  const [centres, setCentres] = useState([]);
  const [selectedCentreId, setSelectedCentreId] = useState('');
  const [slots, setSlots] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [loadingCentres, setLoadingCentres] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [bookingSlot, setBookingSlot] = useState(null);
  const [bookingCrop, setBookingCrop] = useState('');
  const [bookingQty, setBookingQty] = useState('250');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const list = await fetchCentres();
        if (active) {
          setCentres(list);
          if (list.length > 0) {
            setSelectedCentreId(list[0]._id);
          }
        }
      } catch (error) {
        if (active) setErrorMessage(extractApiError(error).message);
      } finally {
        if (active) setLoadingCentres(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedCentreId) {
      setSlots([]);
      return;
    }

    let active = true;
    const loadSlots = async () => {
      setLoadingSlots(true);
      try {
        const params = { centreId: selectedCentreId };
        if (dateFilter) params.date = dateFilter;
        const list = await fetchSlots(params);
        if (active) setSlots(list);
      } catch (error) {
        if (active) setErrorMessage(extractApiError(error).message);
      } finally {
        if (active) setLoadingSlots(false);
      }
    };
    loadSlots();
    return () => {
      active = false;
    };
  }, [selectedCentreId, dateFilter]);

  const allCrops = useMemo(() => {
    const set = new Set();
    centres.forEach((c) => (c.supportedCrops || []).forEach((crop) => set.add(crop)));
    return [...set].sort();
  }, [centres]);

  const filteredCentres = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return centres.filter((c) => {
      const matchesCrop =
        !selectedCrop ||
        (c.supportedCrops || []).some((crop) => crop.toLowerCase() === selectedCrop.toLowerCase());
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        (c.supportedCrops || []).some((crop) => crop.toLowerCase().includes(q));
      return matchesCrop && matchesQuery;
    });
  }, [centres, searchTerm, selectedCrop]);

  const selectedCentre = centres.find((c) => c._id === selectedCentreId) || null;

  const openBookingModal = (slot) => {
    const crops = selectedCentre?.supportedCrops || [];
    setBookingSlot(slot);
    setBookingCrop(
      selectedCrop && crops.includes(selectedCrop) ? selectedCrop : crops[0] || ''
    );
    setBookingQty('250');
    setBookingError('');
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingSlot) return;
    setBookingError('');
    setSubmittingBooking(true);

    try {
      const booking = await createBooking({
        slotId: bookingSlot._id,
        cropName: bookingCrop,
        expectedQuantityKg: Number(bookingQty),
      });

      setSlots((prev) =>
        prev.map((s) =>
          s._id === bookingSlot._id
            ? {
                ...s,
                bookedCount: (s.bookedCount || 0) + 1,
                remainingCapacity: Math.max(
                  0,
                  (s.remainingCapacity ?? s.maxCapacity - (s.bookedCount || 0)) - 1
                ),
              }
            : s
        )
      );

      setBookingSlot(null);
      setCreatedBooking(booking);
    } catch (error) {
      setBookingError(extractApiError(error).message);
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/15 bg-emerald-950 text-white shadow-sm">
        <img
          src={centreBannerImg}
          alt={t('centres.title')}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-900/80 to-emerald-950/50" />
        <div className="relative z-10 p-6 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('centres.title')}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-emerald-100">{t('centres.subtitle')}</p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('centres.searchPlaceholder')}
                className="w-full rounded-xl border border-white/20 bg-white/95 py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <Link
              to="/farmer/bookings"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-stone-900 shadow-xs transition hover:bg-amber-300"
            >
              <Ticket className="h-4 w-4" />
              <span>{t('nav.myBookings')}</span>
            </Link>
          </div>

          {allCrops.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCrop('')}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  !selectedCrop
                    ? 'bg-amber-400 text-stone-900'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {t('centres.allCrops')}
              </button>
              {allCrops.map((crop) => (
                <button
                  key={crop}
                  type="button"
                  onClick={() => setSelectedCrop(crop === selectedCrop ? '' : crop)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    selectedCrop === crop
                      ? 'bg-amber-400 text-stone-900'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {crop}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {createdBooking && (
        <section className="space-y-3 rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              <h2 className="text-base font-bold">{t('bookings.bookingConfirmedTitle')}</h2>
            </div>
            <button
              type="button"
              onClick={() => setCreatedBooking(null)}
              className="rounded-lg p-1 text-stone-500 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <QrTicketCard booking={createdBooking} />
        </section>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {loadingCentres ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-500">
              {t('common.loading')}
            </div>
          ) : filteredCentres.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-500">
              {t('centres.noCentres')}
            </div>
          ) : (
            filteredCentres.map((centre) => {
              const isSelected = centre._id === selectedCentreId;
              return (
                <button
                  key={centre._id}
                  type="button"
                  onClick={() => setSelectedCentreId(centre._id)}
                  className={`w-full rounded-2xl border p-5 text-left transition ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/20'
                      : 'border-stone-200 bg-white hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-bold uppercase text-stone-700">
                        {centre.code}
                      </span>
                      <h2 className="mt-1.5 text-base font-bold text-stone-900">{centre.name}</h2>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      {t('centres.active')}
                    </span>
                  </div>

                  <p className="mt-2 flex items-start gap-1.5 text-xs text-stone-600">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>
                      {centre.address} ({centre.district}, {centre.state})
                    </span>
                  </p>

                  {centre.supportedCrops?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {centre.supportedCrops.map((crop) => (
                        <span
                          key={crop}
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                        >
                          <Sprout className="h-3 w-3" />
                          {crop}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
                  <Building2 className="h-5 w-5 text-emerald-700" />
                  <span>{selectedCentre ? selectedCentre.name : t('centres.slotsTitle')}</span>
                </h2>
                <p className="mt-0.5 text-xs text-stone-500">{t('bookings.pickSlotHint')}</p>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="slot-date-filter" className="sr-only">
                  {t('centres.filterDate')}
                </label>
                <input
                  id="slot-date-filter"
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 focus:border-emerald-600 focus:outline-none"
                />
                {dateFilter && (
                  <button
                    type="button"
                    onClick={() => setDateFilter('')}
                    className="rounded-lg bg-stone-100 px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-200"
                  >
                    {t('centres.allDates')}
                  </button>
                )}
              </div>
            </div>

            {!selectedCentre ? (
              <p className="py-10 text-center text-sm text-stone-500">
                {t('centres.selectCentreHint')}
              </p>
            ) : loadingSlots ? (
              <p className="py-10 text-center text-sm text-stone-500">{t('common.loading')}</p>
            ) : slots.length === 0 ? (
              <p className="py-10 text-center text-sm text-stone-500">{t('centres.noSlots')}</p>
            ) : (
              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                {slots.map((slot) => {
                  const remaining =
                    slot.remainingCapacity ??
                    Math.max(0, slot.maxCapacity - (slot.bookedCount || 0));
                  const pct = Math.min(
                    100,
                    Math.round(((slot.bookedCount || 0) / Math.max(1, slot.maxCapacity)) * 100)
                  );
                  const isFull = remaining === 0;
                  const canBook = slot.isOpen && !isFull;

                  const statusLabel = !slot.isOpen
                    ? t('centres.closed')
                    : isFull
                    ? t('centres.full')
                    : t('centres.open');
                  const statusClass = !slot.isOpen
                    ? 'bg-stone-100 text-stone-600'
                    : isFull
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-800';

                  return (
                    <div
                      key={slot._id}
                      className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-stone-50/70 p-4 transition hover:border-emerald-300"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                            <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                            {slot.date}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusClass}`}
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-stone-900">
                          <Clock className="h-4 w-4 text-emerald-700" />
                          {slot.startTime} – {slot.endTime}
                        </p>

                        <div className="mt-3">
                          <div className="flex items-center justify-between text-xs text-stone-600">
                            <span className="flex items-center gap-1 font-medium">
                              <Users className="h-3.5 w-3.5 text-emerald-700" />
                              {t('centres.spotsLeft', { remaining, max: slot.maxCapacity })}
                            </span>
                            <span>{t('centres.bookedCount', { booked: slot.bookedCount || 0 })}</span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-200">
                            <div
                              className={`h-full rounded-full ${
                                isFull ? 'bg-red-500' : 'bg-emerald-600'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canBook}
                        onClick={() => openBookingModal(slot)}
                        className="mt-4 w-full rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
                      >
                        {canBook ? t('bookings.bookSlotBtn') : statusLabel}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {bookingSlot && selectedCentre && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-emerald-800 px-6 py-4 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                  {selectedCentre.code} • {selectedCentre.name}
                </p>
                <h3 className="text-lg font-bold">{t('bookings.modalTitle')}</h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingSlot(null)}
                className="rounded-lg p-1 text-emerald-100 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="space-y-4 p-6">
              <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs font-semibold text-stone-700">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-emerald-700" />
                  {bookingSlot.date}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-emerald-700" />
                  {bookingSlot.startTime} – {bookingSlot.endTime}
                </span>
              </div>

              {bookingError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {bookingError}
                </div>
              )}

              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                  <Sprout className="h-4 w-4 text-emerald-700" />
                  <span>{t('bookings.selectCrop')} *</span>
                </label>

                {selectedCentre.supportedCrops?.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedCentre.supportedCrops.map((crop) => (
                      <button
                        key={crop}
                        type="button"
                        onClick={() => setBookingCrop(crop)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          bookingCrop === crop
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'border border-stone-200 bg-stone-50 text-stone-700 hover:border-emerald-400'
                        }`}
                      >
                        {crop}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    type="text"
                    required
                    value={bookingCrop}
                    onChange={(e) => setBookingCrop(e.target.value)}
                    placeholder={t('bookings.cropPlaceholder')}
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-qty"
                  className="flex items-center gap-1.5 text-sm font-semibold text-stone-700"
                >
                  <Scale className="h-4 w-4 text-emerald-700" />
                  <span>{t('bookings.expectedQty')} *</span>
                </label>
                <input
                  id="booking-qty"
                  type="number"
                  min={1}
                  max={1000000}
                  required
                  value={bookingQty}
                  onChange={(e) => setBookingQty(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUANTITY_PRESETS.map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setBookingQty(String(qty))}
                      className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      {qty} kg
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={submittingBooking || !bookingCrop}
                  className="flex-1 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  {submittingBooking ? t('bookings.bookingInProgress') : t('bookings.confirmBookBtn')}
                </button>
                <button
                  type="button"
                  onClick={() => setBookingSlot(null)}
                  className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
                >
                  {t('adminCentres.cancelEdit')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
