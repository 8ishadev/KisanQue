import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Plus,
  Power,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { createCentre, fetchCentres, updateCentre } from '../../services/centreService';
import { createSlot, fetchSlots, updateSlot } from '../../services/slotService';
import { extractApiError } from '../../services/api';
import centreBannerImg from '../../assets/centre-banner.jpg';

const EMPTY_CENTRE_FORM = {
  name: '',
  code: '',
  district: '',
  state: '',
  address: '',
  supportedCrops: '',
  isActive: true,
};

export function ManageCentresSlotsPage() {
  const { t } = useTranslation();

  const [centres, setCentres] = useState([]);
  const [selectedCentreId, setSelectedCentreId] = useState('');
  const [slots, setSlots] = useState([]);
  const [centreForm, setCentreForm] = useState(EMPTY_CENTRE_FORM);
  const [editingCentreId, setEditingCentreId] = useState(null);
  const [showCentreForm, setShowCentreForm] = useState(false);

  const [slotForm, setSlotForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    startTime: '09:00',
    endTime: '12:00',
    maxCapacity: 25,
  });
  const [capacityDrafts, setCapacityDrafts] = useState({});

  const [loadingCentres, setLoadingCentres] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const loadCentres = useCallback(async () => {
    try {
      const list = await fetchCentres({ includeInactive: true });
      setCentres(list);
      setSelectedCentreId((prev) => prev || list[0]?._id || '');
    } catch (error) {
      setErrorMessage(extractApiError(error).message);
    } finally {
      setLoadingCentres(false);
    }
  }, []);

  const loadSlots = useCallback(async (centreId) => {
    if (!centreId) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    try {
      const list = await fetchSlots({ centreId });
      setSlots(list);
      const drafts = {};
      list.forEach((s) => {
        drafts[s._id] = s.maxCapacity;
      });
      setCapacityDrafts(drafts);
    } catch (error) {
      setErrorMessage(extractApiError(error).message);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    loadCentres();
  }, [loadCentres]);

  useEffect(() => {
    loadSlots(selectedCentreId);
  }, [selectedCentreId, loadSlots]);

  const startCreateCentre = () => {
    setEditingCentreId(null);
    setCentreForm(EMPTY_CENTRE_FORM);
    setShowCentreForm(true);
    setErrorMessage('');
  };

  const startEditCentre = (centre) => {
    setEditingCentreId(centre._id);
    setCentreForm({
      name: centre.name,
      code: centre.code,
      district: centre.district,
      state: centre.state,
      address: centre.address,
      supportedCrops: (centre.supportedCrops || []).join(', '),
      isActive: centre.isActive,
    });
    setShowCentreForm(true);
    setErrorMessage('');
  };

  const handleCentreSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    setSubmitting(true);

    try {
      if (editingCentreId) {
        const updated = await updateCentre(editingCentreId, centreForm);
        setCentres((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
      } else {
        const created = await createCentre(centreForm);
        setCentres((prev) => [...prev, created]);
        setSelectedCentreId(created._id);
      }
      setShowCentreForm(false);
      setEditingCentreId(null);
      setCentreForm(EMPTY_CENTRE_FORM);
      setStatusMessage(t('adminCentres.centreSaved'));
    } catch (error) {
      setErrorMessage(extractApiError(error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    if (!selectedCentreId) return;
    setErrorMessage('');
    setStatusMessage('');
    setSubmitting(true);

    try {
      await createSlot({
        centreId: selectedCentreId,
        ...slotForm,
        maxCapacity: Number(slotForm.maxCapacity),
      });
      await loadSlots(selectedCentreId);
      setStatusMessage(t('adminCentres.slotCreated'));
    } catch (error) {
      setErrorMessage(extractApiError(error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSlot = async (slot) => {
    setErrorMessage('');
    setStatusMessage('');
    try {
      const updated = await updateSlot(slot._id, { isOpen: !slot.isOpen });
      setSlots((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      setStatusMessage(t('adminCentres.slotUpdated'));
    } catch (error) {
      setErrorMessage(extractApiError(error).message);
    }
  };

  const handleUpdateCapacity = async (slot) => {
    setErrorMessage('');
    setStatusMessage('');
    try {
      const nextCap = Number(capacityDrafts[slot._id]);
      const updated = await updateSlot(slot._id, { maxCapacity: nextCap });
      setSlots((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      setStatusMessage(t('adminCentres.slotUpdated'));
    } catch (error) {
      setErrorMessage(extractApiError(error).message);
    }
  };

  const selectedCentre = centres.find((c) => c._id === selectedCentreId) || null;
  const inputClass =
    'mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20';

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/15 bg-emerald-950 text-white shadow-sm">
        <img
          src={centreBannerImg}
          alt={t('adminCentres.title')}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-900/85 to-emerald-950/55" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t('adminCentres.title')}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-emerald-100">
              {t('adminCentres.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={startCreateCentre}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-stone-900 shadow-sm transition hover:bg-amber-300"
          >
            <Plus className="h-4 w-4" />
            <span>{t('adminCentres.newCentre')}</span>
          </button>
        </div>
      </section>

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
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {showCentreForm && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-900">
              {editingCentreId ? t('adminCentres.editCentre') : t('adminCentres.newCentre')}
            </h2>
            <button
              type="button"
              onClick={() => setShowCentreForm(false)}
              className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleCentreSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                {t('adminCentres.centreName')} *
              </label>
              <input
                type="text"
                required
                value={centreForm.name}
                onChange={(e) => setCentreForm((p) => ({ ...p, name: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                {t('adminCentres.centreCode')} *
              </label>
              <input
                type="text"
                required
                value={centreForm.code}
                onChange={(e) => setCentreForm((p) => ({ ...p, code: e.target.value }))}
                placeholder="NSK-02"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                {t('adminCentres.district')} *
              </label>
              <input
                type="text"
                required
                value={centreForm.district}
                onChange={(e) => setCentreForm((p) => ({ ...p, district: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                {t('adminCentres.state')} *
              </label>
              <input
                type="text"
                required
                value={centreForm.state}
                onChange={(e) => setCentreForm((p) => ({ ...p, state: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700">
                {t('adminCentres.address')} *
              </label>
              <input
                type="text"
                required
                value={centreForm.address}
                onChange={(e) => setCentreForm((p) => ({ ...p, address: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                {t('adminCentres.cropsLabel')}
              </label>
              <input
                type="text"
                value={centreForm.supportedCrops}
                onChange={(e) => setCentreForm((p) => ({ ...p, supportedCrops: e.target.value }))}
                placeholder={t('adminCentres.cropsPlaceholder')}
                className={inputClass}
              />
            </div>

            <div className="flex items-center gap-2 pt-5">
              <input
                id="centre-active-toggle"
                type="checkbox"
                checked={centreForm.isActive}
                onChange={(e) => setCentreForm((p) => ({ ...p, isActive: e.target.checked }))}
                className="h-4 w-4 rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
              />
              <label htmlFor="centre-active-toggle" className="text-sm font-medium text-stone-700">
                {t('adminCentres.activeToggle')}
              </label>
            </div>

            <div className="flex gap-2 sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {editingCentreId ? t('adminCentres.saveCentre') : t('adminCentres.createCentre')}
              </button>
              <button
                type="button"
                onClick={() => setShowCentreForm(false)}
                className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                {t('adminCentres.cancelEdit')}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {loadingCentres ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-500">
              {t('common.loading')}
            </div>
          ) : (
            centres.map((centre) => {
              const isSelected = centre._id === selectedCentreId;
              return (
                <div
                  key={centre._id}
                  onClick={() => setSelectedCentreId(centre._id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedCentreId(centre._id)}
                  className={`cursor-pointer rounded-2xl border p-5 transition ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/20'
                      : 'border-stone-200 bg-white hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-bold uppercase text-stone-700">
                        {centre.code}
                      </span>
                      <h3 className="mt-1.5 text-base font-bold text-stone-900">{centre.name}</h3>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {centre.district}, {centre.state}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          centre.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {centre.isActive ? t('centres.active') : t('centres.inactive')}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startEditCentre(centre);
                        }}
                        aria-label={t('adminCentres.editCentre')}
                        className="rounded-lg border border-stone-200 bg-white p-1.5 text-stone-600 hover:bg-stone-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="space-y-5 lg:col-span-7">
          {selectedCentre && (
            <>
              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <Plus className="h-4 w-4 text-emerald-700" />
                  <span>
                    {t('adminCentres.newSlot')} — {selectedCentre.name}
                  </span>
                </h2>

                <form onSubmit={handleCreateSlot} className="mt-4 grid gap-3 sm:grid-cols-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-600">
                      {t('adminCentres.date')}
                    </label>
                    <input
                      type="date"
                      required
                      value={slotForm.date}
                      onChange={(e) => setSlotForm((p) => ({ ...p, date: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600">
                      {t('adminCentres.startTime')}
                    </label>
                    <input
                      type="time"
                      required
                      value={slotForm.startTime}
                      onChange={(e) => setSlotForm((p) => ({ ...p, startTime: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600">
                      {t('adminCentres.endTime')}
                    </label>
                    <input
                      type="time"
                      required
                      value={slotForm.endTime}
                      onChange={(e) => setSlotForm((p) => ({ ...p, endTime: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600">
                      {t('adminCentres.maxCapacity')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5000}
                      required
                      value={slotForm.maxCapacity}
                      onChange={(e) => setSlotForm((p) => ({ ...p, maxCapacity: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      {t('adminCentres.createSlotBtn')}
                    </button>
                  </div>
                </form>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <Building2 className="h-4 w-4 text-emerald-700" />
                  <span>{t('centres.slotsTitle')}</span>
                </h2>

                {loadingSlots ? (
                  <p className="py-8 text-center text-sm text-stone-500">{t('common.loading')}</p>
                ) : slots.length === 0 ? (
                  <p className="py-8 text-center text-sm text-stone-500">{t('centres.noSlots')}</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {slots.map((slot) => (
                      <div
                        key={slot._id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3.5"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs font-semibold text-stone-600">
                            <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                            <span>{slot.date}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] ${
                                slot.isOpen
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-stone-200 text-stone-700'
                              }`}
                            >
                              {slot.isOpen ? t('centres.open') : t('centres.closed')}
                            </span>
                          </div>
                          <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-stone-900">
                            <Clock className="h-4 w-4 text-emerald-700" />
                            {slot.startTime} – {slot.endTime}
                          </p>
                          <p className="text-xs text-stone-500">
                            {t('centres.bookedCount', { booked: slot.bookedCount || 0 })} /{' '}
                            {slot.maxCapacity}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            min={Math.max(1, slot.bookedCount || 0)}
                            max={5000}
                            value={capacityDrafts[slot._id] ?? slot.maxCapacity}
                            onChange={(e) =>
                              setCapacityDrafts((p) => ({ ...p, [slot._id]: e.target.value }))
                            }
                            className="w-20 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateCapacity(slot)}
                            className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                          >
                            {t('adminCentres.updateCap')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleSlot(slot)}
                            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              slot.isOpen
                                ? 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                                : 'bg-emerald-700 text-white hover:bg-emerald-800'
                            }`}
                          >
                            <Power className="h-3.5 w-3.5" />
                            <span>
                              {slot.isOpen
                                ? t('adminCentres.toggleClose')
                                : t('adminCentres.toggleOpen')}
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
