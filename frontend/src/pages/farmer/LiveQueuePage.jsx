import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../hooks/useSocket';
import { fetchCentres } from '../../services/centreService';
import { fetchMyBookings } from '../../services/bookingService';
import { fetchCentreQueue } from '../../services/queueService';
import { extractApiError } from '../../services/api';
import { LiveQueueBoard } from '../../components/queue/LiveQueueBoard';

export function LiveQueuePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { connected, joinCentreRoom, leaveCentreRoom, subscribeQueueUpdates } = useSocket();

  const [centres, setCentres] = useState([]);
  const [selectedCentreId, setSelectedCentreId] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [queueData, setQueueData] = useState({ queue: [], summary: null });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const list = await fetchCentres();
        let preferredCentreId = list[0]?._id || '';

        if (user?.role === 'farmer') {
          try {
            const myBookings = await fetchMyBookings();
            const activeBooking = myBookings.find((b) => b.queueStatus !== 'cancelled');
            if (activeBooking?.centre?._id) {
              preferredCentreId = activeBooking.centre._id;
            }
          } catch {
            // Keep default first centre
          }
        }

        if (active) {
          setCentres(list);
          setSelectedCentreId(preferredCentreId);
        }
      } catch (error) {
        if (active) setErrorMessage(extractApiError(error).message);
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [user?.role]);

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

      <LiveQueueBoard
        title={t('queue.farmerTitle')}
        subtitle={t('queue.farmerSubtitle')}
        centres={centres}
        selectedCentreId={selectedCentreId}
        onSelectCentre={setSelectedCentreId}
        dateFilter={dateFilter}
        onDateChange={setDateFilter}
        queue={queueData.queue}
        summary={queueData.summary}
        loading={loading}
        connected={connected}
        highlightFarmerId={user?.role === 'farmer' ? user.id : null}
      />
    </div>
  );
}
