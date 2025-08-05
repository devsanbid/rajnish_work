import { useEffect, useRef, useCallback } from 'react';
import realtimeService from '../services/realtimeService';

export const useRealtime = (userId, role) => {
  const isInitialized = useRef(false);

  useEffect(() => {
    if (userId && role && !isInitialized.current) {
      realtimeService.connect(userId, role);
      realtimeService.requestNotificationPermission();
      isInitialized.current = true;
    }

    return () => {
      if (isInitialized.current) {
        realtimeService.disconnect();
        isInitialized.current = false;
      }
    };
  }, [userId, role]);

  const addEventListener = useCallback((event, callback) => {
    return realtimeService.addEventListener(event, callback);
  }, []);

  const removeEventListener = useCallback((event, callback) => {
    realtimeService.removeEventListener(event, callback);
  }, []);

  const emit = useCallback((event, data) => {
    realtimeService.emit(event, data);
  }, []);

  const isConnected = realtimeService.getConnectionStatus();

  return {
    addEventListener,
    removeEventListener,
    emit,
    isConnected
  };
};

export const useRealtimeEvent = (event, callback, dependencies = []) => {
  useEffect(() => {
    const unsubscribe = realtimeService.addEventListener(event, callback);
    return unsubscribe;
  }, dependencies);
};

export const useAppointmentUpdates = (callback) => {
  useRealtimeEvent('appointment-status-updated', callback);
  useRealtimeEvent('new-appointment-request', callback);
};

export const usePrescriptionUpdates = (callback) => {
  useRealtimeEvent('prescription-updated', callback);
  useRealtimeEvent('prescription-purchased', callback);
};

export const usePaymentUpdates = (callback) => {
  useRealtimeEvent('payment-updated', callback);
};

export const useSystemNotifications = (callback) => {
  useRealtimeEvent('system-notification', callback);
};