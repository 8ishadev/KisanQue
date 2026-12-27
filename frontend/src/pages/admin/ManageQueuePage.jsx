import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSocket } from '../../hooks/useSocket';
import { fetchCentres } from '../../services/centreService';
import { fetchCentreQueue, updateQueueEntry } from '../../services/queueService';
import { extractApiError } from '../../services/api';
import { LiveQueueBoard } from '../../components/queue/LiveQueueBoard';

export function ManageQueuePage() {
  const { t } = useTranslation();
  const { connected, joinCentreRoom, leaveCentreRoom, subscribeQueueUpdates } = useSocket();

  const [centres, setCentres] = useState([]);
  const [selectedCentreId, setSelectedCentreId] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [queueData, setQueueData] = useState({ queue: [], summary: null });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let active = true;
    fetchCentres({ includeInactive: true })
      .then((list) => {
        if (active) {
          setCentres(list);
          setSelectedCentreId(list[0]?._id || '');
        }
      })
      .catch((err) => {
        if (active) setErrorMessage(extractApiError(err).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadQueue = useCallback(async () => {
    if (!selectedCentreId) return;
    setLoading(true);
    try {
      const params = dateFilter ? { date: dateFilter } : {};
      const data = await fetchCentreQueue(selectedCentreId, params);
      setQueueData({ queue: data.queue, summary: data.summary });
    } catch (error) {
      setErrorMessage(extractApiError(error).message);
    } finally {
      setLoading(false);
    }
  }, [selectedCentreId, dateFilter]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  useEffect(() => {
    if (!selectedCentreId) return undefined;
    joinCentreRoom(selectedCentreId);
    const unsubscribe = subscribeQueueUpdates((payload) => {
      if (String(payload?.centreId) === String(selectedCentreId)) {
        loadQueue();
      }
    });
    return () => {
      unsubscribe();
      leaveCentreRoom(selectedCentreId);
    };
  }, [selectedCentreId, joinCentreRoom, leaveCentreRoom, subscribeQueueUpdates, loadQueue]);

  const handleUpdateQueue = async (bookingId, payload) => {
    setErrorMessage('');
    setStatusMessage('');
    setUpdatingId(bookingId);
    try {
      const updated = await updateQueueEntry(bookingId, payload);
      setStatusMessage(
        t('queue.updatedSuccess', {
          token: updated.tokenNumber,
          status: t(`bookings.status.${updated.queueStatus}`),
        })
      );
      await loadQueue();
    } catch (error) {
      setErrorMessage(extractApiError(error).message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-4">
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

      <LiveQueueBoard
        title={t('queue.adminTitle')}
        subtitle={t('queue.adminSubtitle')}
        centres={centres}
        selectedCentreId={selectedCentreId}
        onSelectCentre={setSelectedCentreId}
        dateFilter={dateFilter}
        onDateChange={setDateFilter}
        queue={queueData.queue}
        summary={queueData.summary}
        loading={loading}
        connected={connected}
        isAdmin
        updatingId={updatingId}
        onUpdateQueue={handleUpdateQueue}
      />
    </div>
  );
}
