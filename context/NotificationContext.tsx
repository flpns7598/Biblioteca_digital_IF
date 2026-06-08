import React, {
  createContext, useContext, useState, useEffect,
  useCallback, useRef, ReactNode,
} from 'react';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  setupNotificationChannels,
  requestNotificationPermissions,
  resetBadge,
  NotificationData,
} from '@/services/NotificationService';

// ─── Tipos ───────────────────────────────────────────────────────────────────
export interface NotificationHistoryItem {
  id: string;
  title: string;
  body: string;
  data: NotificationData;
  receivedAt: string; // ISO string
  read: boolean;
}

interface NotificationContextType {
  history: NotificationHistoryItem[];
  unreadCount: number;
  permissionGranted: boolean;
  markAllAsRead: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  requestPermission: () => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const STORAGE_KEY = 'notification_history';

// ─── Provider ────────────────────────────────────────────────────────────────
export function NotificationProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<NotificationHistoryItem[]>([]);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    initialize();
    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  const initialize = async () => {
    // Carregar histórico salvo (disponível em todas as plataformas)
    await loadHistory();

    // Notificações nativas não estão disponíveis na web
    if (Platform.OS === 'web') return;

    // Configurar canais Android
    await setupNotificationChannels();

    // Verificar permissões existentes (não solicitar automaticamente)
    const { status } = await Notifications.getPermissionsAsync();
    setPermissionGranted(status === 'granted');

    // Listener: notificação recebida com app aberto
    notificationListener.current = Notifications.addNotificationReceivedListener(
      (notification) => {
        const { title, body, data } = notification.request.content;
        if (title && body) {
          addToHistory({
            id: notification.request.identifier,
            title,
            body,
            data: (data as NotificationData) || { type: 'reserva_confirmada', reservationId: '', bookTitle: '' },
            receivedAt: new Date().toISOString(),
            read: false,
          });
        }
      }
    );

    // Listener: usuário tocou na notificação
    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const id = response.notification.request.identifier;
        markAsRead(id);
      }
    );
  };

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) setHistory(JSON.parse(stored));
    } catch (e) {
      // ignore
    }
  };

  const saveHistory = async (items: NotificationHistoryItem[]) => {
    try {
      // Manter apenas as últimas 50 notificações
      const trimmed = items.slice(0, 50);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch (e) {
      // ignore
    }
  };

  const addToHistory = useCallback((item: NotificationHistoryItem) => {
    setHistory(prev => {
      const updated = [item, ...prev].slice(0, 50);
      saveHistory(updated);
      return updated;
    });
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    setHistory(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, read: true } : n);
      saveHistory(updated);
      return updated;
    });
  }, []);

  const markAllAsRead = useCallback(async () => {
    setHistory(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      saveHistory(updated);
      return updated;
    });
    await resetBadge();
  }, []);

  const clearHistory = useCallback(async () => {
    setHistory([]);
    await AsyncStorage.removeItem(STORAGE_KEY);
    await resetBadge();
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    const granted = await requestNotificationPermissions();
    setPermissionGranted(granted);
    return granted;
  }, []);

  const unreadCount = history.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      history,
      unreadCount,
      permissionGranted,
      markAllAsRead,
      markAsRead,
      clearHistory,
      requestPermission,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
