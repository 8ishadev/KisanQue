import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../hooks/useAuth';

export const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestToast, setLatestToast] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
      setNotifications([]);
      setUnreadCount(0);
      setLatestToast(null);
      return undefined;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });
    socketRef.current = socket;

    const handleConnect = () => {
      setConnected(true);
      if (user.role === 'farmer' && user.id) {
        socket.emit('join:farmer', { farmerId: user.id });
      }
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleNotification = (notification) => {
      setNotifications((prev) => [notification, ...prev].slice(0, 20));
      setUnreadCount((prev) => prev + 1);
      setLatestToast(notification);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('notification:new', handleNotification);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('notification:new', handleNotification);
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!latestToast) return undefined;
    const timer = setTimeout(() => setLatestToast(null), 6000);
    return () => clearTimeout(timer);
  }, [latestToast]);

  const markAllRead = useCallback(() => {
    setUnreadCount(0);
  }, []);

  const dismissToast = useCallback(() => {
    setLatestToast(null);
  }, []);

  const joinCentreRoom = useCallback((centreId) => {
    if (socketRef.current && centreId) {
      socketRef.current.emit('join:centre', { centreId });
    }
  }, []);

  const leaveCentreRoom = useCallback((centreId) => {
    if (socketRef.current && centreId) {
      socketRef.current.emit('leave:centre', { centreId });
    }
  }, []);

  const subscribeQueueUpdates = useCallback((handler) => {
    const socket = socketRef.current;
    if (!socket) return () => {};
    socket.on('queue:updated', handler);
    return () => {
      socket.off('queue:updated', handler);
    };
  }, []);

  const subscribeProcurementUpdates = useCallback((handler) => {
    const socket = socketRef.current;
    if (!socket) return () => {};
    socket.on('procurement:updated', handler);
    return () => {
      socket.off('procurement:updated', handler);
    };
  }, []);

  const value = useMemo(
    () => ({
      connected,
      notifications,
      unreadCount,
      latestToast,
      markAllRead,
      dismissToast,
      joinCentreRoom,
      leaveCentreRoom,
      subscribeQueueUpdates,
      subscribeProcurementUpdates,
    }),
    [
      connected,
      notifications,
      unreadCount,
      latestToast,
      markAllRead,
      dismissToast,
      joinCentreRoom,
      leaveCentreRoom,
      subscribeQueueUpdates,
      subscribeProcurementUpdates,
    ]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
