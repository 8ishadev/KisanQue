import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  MapPin,
  Phone,
  QrCode,
  Scale,
  ScanLine,
  Search,
  Sprout,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { fetchCentres } from '../../services/centreService';
import { fetchCentreBookings, verifyBookingArrival } from '../../services/bookingService';
import { extractApiError } from '../../services/api';
import centreBannerImg from '../../assets/centre-banner.jpg';

export function VerifyBookingsPage() {
  const { t } = useTranslation();

  const [centres, setCentres] = useState([]);
  const [selectedCentreId, setSelectedCentreId] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loadingCentres, setLoadingCentres] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);

  const [tokenInput, setTokenInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [verifiedBooking, setVerifiedBooking] = useState(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const fileInputRef = useRef(null);

  const loadCentres = useCallback(async () => {
    try {
      const list = await fetchCentres({ includeInactive: true });
      setCentres(list);
      setSelectedCentreId((prev) => prev || list[0]?._id || '');
    } catch (error) {
      setVerifyError(extractApiError(error).message);
    } finally {
      setLoadingCentres(false);
    }
  }, []);

  const loadBookings = useCallback(async () => {
    if (!selectedCentreId) {
      setBookings([]);
      return;
    }
    setLoadingBookings(true);
    try {
      const params = {};
      if (dateFilter) params.date = dateFilter;
      const list = await fetchCentreBookings(selectedCentreId, params);
      setBookings(list);
    } catch (error) {
      setVerifyError(extractApiError(error).message);
    } finally {
      setLoadingBookings(false);
    }
  }, [selectedCentreId, dateFilter]);

  useEffect(() => {
    loadCentres();
  }, [loadCentres]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const submitVerification = useCallback(
    async (rawInput) => {
      const trimmed = (rawInput || '').trim();
      if (!trimmed) return;

      setVerifyError('');
      setVerifiedBooking(null);
      setVerifying(true);

      try {
        const payload = trimmed.startsWith('{')
          ? { qrData: trimmed, centreId: selectedCentreId || undefined }
          : { tokenNumber: trimmed, centreId: selectedCentreId || undefined };

        const booking = await verifyBookingArrival(payload);
        setVerifiedBooking(booking);
        setTokenInput('');
        setBookings((prev) => {
          const exists = prev.some((b) => b._id === booking._id);
          return exists
            ? prev.map((b) => (b._id === booking._id ? booking : b))
            : [booking, ...prev];
        });
      } catch (error) {
        setVerifyError(extractApiError(error).message);
      } finally {
        setVerifying(false);
      }
    },
    [selectedCentreId]
  );

  const handleFormVerify = (e) => {
    e.preventDefault();
    submitVerification(tokenInput);
  };

  const handleQrFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVerifyError('');

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      URL.revokeObjectURL(objectUrl);

      if (code?.data) {
        setTokenInput(code.data);
        submitVerification(code.data);
      } else {
        setVerifyError(t('adminBookings.qrUnreadable'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setVerifyError(t('adminBookings.qrUnreadable'));
    };
    img.src = objectUrl;
    e.target.value = '';
  };

  const startCameraScanner = async () => {
    setVerifyError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setVerifyError(t('adminBookings.cameraUnavailable'));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraOpen(true);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      });

      const canvas = document.createElement('canvas');
      const scanFrame = () => {
        const video = videoRef.current;
        if (video && video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code?.data) {
            stopCamera();
            setTokenInput(code.data);
            submitVerification(code.data);
            return;
          }
        }
        if (streamRef.current) {
          rafRef.current = requestAnimationFrame(scanFrame);
        }
      };
      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      setVerifyError(t('adminBookings.cameraUnavailable'));
    }
  };

  const stats = useMemo(() => {
    const active = bookings.filter((b) => b.queueStatus !== 'cancelled');
    return {
      total: active.length,
      verified: active.filter((b) => b.isVerified).length,
      pending: active.filter((b) => !b.isVerified).length,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter(
      (b) =>
        b.tokenNumber.toLowerCase().includes(q) ||
        b.cropName.toLowerCase().includes(q) ||
        (b.farmer?.name && b.farmer.name.toLowerCase().includes(q)) ||
        (b.farmer?.phone && b.farmer.phone.includes(q))
    );
  }, [bookings, searchTerm]);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/15 bg-emerald-950 text-white shadow-sm">
        <img
          src={centreBannerImg}
          alt={t('adminBookings.title')}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-900/85 to-emerald-950/55" />
        <div className="relative z-10 flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t('adminBookings.title')}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-emerald-100">
              {t('adminBookings.subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] uppercase text-emerald-200">{t('bookings.statTotal')}</p>
              <p className="text-xl font-extrabold">{stats.total}</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] uppercase text-amber-200">{t('bookings.statPending')}</p>
              <p className="text-xl font-extrabold">{stats.pending}</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] uppercase text-emerald-200">{t('bookings.statVerified')}</p>
              <p className="text-xl font-extrabold">{stats.verified}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
              <ScanLine className="h-5 w-5 text-emerald-700" />
              <span>{t('adminBookings.verifyDeskTitle')}</span>
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">{t('adminBookings.verifyDeskDesc')}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleQrFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <Upload className="h-4 w-4" />
              <span>{t('adminBookings.uploadQrBtn')}</span>
            </button>

            <button
              type="button"
              onClick={cameraOpen ? stopCamera : startCameraScanner}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              <Camera className="h-4 w-4" />
              <span>
                {cameraOpen ? t('adminBookings.stopCameraBtn') : t('adminBookings.scanCameraBtn')}
              </span>
            </button>
          </div>
        </div>

        {cameraOpen && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-emerald-300 bg-stone-950 p-3">
            <div className="mb-2 flex items-center justify-between text-xs text-emerald-200">
              <span>{t('adminBookings.cameraHint')}</span>
              <button
                type="button"
                onClick={stopCamera}
                className="rounded p-1 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <video ref={videoRef} muted playsInline className="mx-auto max-h-64 rounded-xl" />
          </div>
        )}

        <form onSubmit={handleFormVerify} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <QrCode className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder={t('adminBookings.tokenPlaceholder')}
              className="w-full rounded-xl border border-stone-300 py-2.5 pl-10 pr-4 font-mono text-sm text-stone-900 placeholder:font-sans placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>
          <button
            type="submit"
            disabled={verifying || !tokenInput.trim()}
            className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-50"
          >
            {verifying ? t('adminBookings.verifying') : t('adminBookings.verifyBtn')}
          </button>
        </form>

        {verifyError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {verifyError}
          </div>
        )}

        {verifiedBooking && (
          <div className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                <h3 className="text-base font-bold">
                  {t('adminBookings.verifiedBanner', { token: verifiedBooking.tokenNumber })}
                </h3>
              </div>
              <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white">
                {t('bookings.queuePos')} #{verifiedBooking.queuePosition}
              </span>
            </div>

            <div className="mt-3 grid gap-3 text-xs text-stone-700 sm:grid-cols-4">
              <div className="rounded-xl bg-white p-3">
                <p className="flex items-center gap-1 text-stone-500">
                  <User className="h-3.5 w-3.5 text-emerald-700" />
                  {t('roles.farmer')}
                </p>
                <p className="mt-1 font-bold text-stone-900">{verifiedBooking.farmer?.name}</p>
              </div>
              <div className="rounded-xl bg-white p-3">
                <p className="flex items-center gap-1 text-stone-500">
                  <Phone className="h-3.5 w-3.5 text-emerald-700" />
                  {t('dashboard.phone')}
                </p>
                <p className="mt-1 font-bold text-stone-900">
                  {verifiedBooking.farmer?.phone || t('dashboard.notProvided')}
                </p>
              </div>
              <div className="rounded-xl bg-white p-3">
                <p className="flex items-center gap-1 text-stone-500">
                  <Sprout className="h-3.5 w-3.5 text-emerald-700" />
                  {t('bookings.cropDetails')}
                </p>
                <p className="mt-1 font-bold text-stone-900">
                  {verifiedBooking.cropName} ({verifiedBooking.expectedQuantityKg} kg)
                </p>
              </div>
              <div className="rounded-xl bg-white p-3">
                <p className="flex items-center gap-1 text-stone-500">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                  {t('bookings.slotDate')}
                </p>
                <p className="mt-1 font-bold text-stone-900">
                  {verifiedBooking.slot?.date} • {verifiedBooking.slot?.startTime}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedCentreId}
              onChange={(e) => setSelectedCentreId(e.target.value)}
              disabled={loadingCentres}
              className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-semibold text-stone-800 focus:border-emerald-600 focus:outline-none"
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
              onChange={(e) => setDateFilter(e.target.value)}
              className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium text-stone-700 focus:border-emerald-600 focus:outline-none"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="rounded-lg bg-stone-100 px-2.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-200"
              >
                {t('centres.allDates')}
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('adminBookings.searchPlaceholder')}
              className="w-full rounded-xl border border-stone-300 py-2 pl-9 pr-3 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        {loadingBookings ? (
          <p className="py-10 text-center text-sm text-stone-500">{t('common.loading')}</p>
        ) : filteredBookings.length === 0 ? (
          <p className="py-10 text-center text-sm text-stone-500">
            {t('adminBookings.noBookings')}
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {filteredBookings.map((booking) => (
              <div
                key={booking._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-stone-50/70 p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-emerald-900 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                      {booking.tokenNumber}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        booking.isVerified
                          ? 'bg-emerald-100 text-emerald-800'
                          : booking.queueStatus === 'cancelled'
                          ? 'bg-stone-200 text-stone-600'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {t(`bookings.status.${booking.queueStatus}`)}
                    </span>
                    {booking.queuePosition && (
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                        #{booking.queuePosition}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-bold text-stone-900">
                    {booking.farmer?.name}{' '}
                    <span className="font-normal text-stone-500">
                      ({booking.farmer?.phone || t('dashboard.notProvided')})
                    </span>
                  </p>

                  <p className="flex flex-wrap items-center gap-3 text-xs text-stone-600">
                    <span className="inline-flex items-center gap-1">
                      <Sprout className="h-3.5 w-3.5 text-emerald-700" />
                      {booking.cropName}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Scale className="h-3.5 w-3.5 text-emerald-700" />
                      {booking.expectedQuantityKg} kg
                    </span>
                    <span>
                      {booking.slot?.date} • {booking.slot?.startTime} – {booking.slot?.endTime}
                    </span>
                  </p>
                </div>

                <div>
                  {booking.queueStatus === 'booked' && !booking.isVerified ? (
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={() => submitVerification(booking.tokenNumber)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-800 disabled:opacity-50"
                    >
                      <BadgeCheck className="h-4 w-4" />
                      <span>{t('adminBookings.verifyBtn')}</span>
                    </button>
                  ) : booking.isVerified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      {t('adminBookings.checkedInBadge')}
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
