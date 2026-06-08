import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// ─── Handler global (somente em dispositivos nativos) ────────────────────────
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

// ─── IDs dos canais Android ──────────────────────────────────────────────────
export const CHANNELS = {
  RESERVAS: 'biblioteca-reservas',
  DEVOLUCAO: 'biblioteca-devolucao',
  GERAL: 'biblioteca-geral',
} as const;

// ─── Configurar canais Android ───────────────────────────────────────────────
export async function setupNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(CHANNELS.RESERVAS, {
    name: 'Reservas de Livros',
    description: 'Notificações sobre aprovação e status de reservas',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#009639',
    sound: 'default',
  });

  await Notifications.setNotificationChannelAsync(CHANNELS.DEVOLUCAO, {
    name: 'Prazo de Devolução',
    description: 'Lembretes sobre prazo de devolução de livros emprestados',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 500, 200, 500],
    lightColor: '#F59E0B',
    sound: 'default',
  });

  await Notifications.setNotificationChannelAsync(CHANNELS.GERAL, {
    name: 'Geral',
    description: 'Notificações gerais da Biblioteca Digital IFTO',
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#009639',
  });
}

// ─── Solicitar permissões ────────────────────────────────────────────────────
export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// ─── Tipos de dados das notificações ────────────────────────────────────────
export type NotificationData = {
  type: 'reserva_confirmada' | 'reserva_aprovada' | 'devolucao_amanha' | 'devolucao_hoje' | 'reserva_rejeitada';
  reservationId: string;
  bookTitle: string;
  url?: string;
  [key: string]: unknown;
};

// ─── 1. Notificação imediata: reserva confirmada ─────────────────────────────
export async function notifyReservaConfirmada(
  reservationId: string,
  bookTitle: string,
  dataRetirada: string,
): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '📚 Reserva Confirmada!',
        body: `Sua reserva de "${bookTitle}" foi enviada e aguarda aprovação da biblioteca.`,
        data: { type: 'reserva_confirmada', reservationId, bookTitle, dataRetirada, url: '/(tabs)/my-reservations' } as NotificationData,
        sound: 'default',
        ...(Platform.OS === 'android' && { channelId: CHANNELS.RESERVAS }),
      },
      trigger: null, // imediata
    });
    return id;
  } catch (e) {
    console.warn('[Notifications] notifyReservaConfirmada error:', e);
    return null;
  }
}

// ─── 2. Notificação imediata: reserva aprovada ───────────────────────────────
export async function notifyReservaAprovada(
  reservationId: string,
  bookTitle: string,
  dataDevolucao: string,
  prazo: number,
): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '✅ Reserva Aprovada!',
        body: `"${bookTitle}" está disponível para retirada. Devolução em ${prazo} dias (${dataDevolucao}).`,
        data: { type: 'reserva_aprovada', reservationId, bookTitle, url: '/(tabs)/my-reservations' } as NotificationData,
        sound: 'default',
        ...(Platform.OS === 'android' && { channelId: CHANNELS.RESERVAS }),
      },
      trigger: null, // imediata
    });
    return id;
  } catch (e) {
    console.warn('[Notifications] notifyReservaAprovada error:', e);
    return null;
  }
}

// ─── 3. Notificação agendada: 1 dia antes da devolução ──────────────────────
export async function scheduleNotifyDevolucaoAmanha(
  reservationId: string,
  bookTitle: string,
  dataDevolucao: string,
): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  try {
    const [year, month, day] = dataDevolucao.split('-').map(Number);
    const devolucaoDate = new Date(year, month - 1, day, 9, 0, 0); // 9h da manhã
    const amanhaDate = new Date(devolucaoDate);
    amanhaDate.setDate(amanhaDate.getDate() - 1);

    // Só agendar se ainda está no futuro
    if (amanhaDate <= new Date()) return null;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Devolução Amanhã!',
        body: `Lembre-se: "${bookTitle}" deve ser devolvido amanhã (${dataDevolucao}).`,
        data: { type: 'devolucao_amanha', reservationId, bookTitle, url: '/(tabs)/my-reservations' } as NotificationData,
        sound: 'default',
        ...(Platform.OS === 'android' && { channelId: CHANNELS.DEVOLUCAO }),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: amanhaDate,
      },
    });
    return id;
  } catch (e) {
    console.warn('[Notifications] scheduleNotifyDevolucaoAmanha error:', e);
    return null;
  }
}

// ─── 4. Notificação agendada: no dia da devolução ───────────────────────────
export async function scheduleNotifyDevolucaoHoje(
  reservationId: string,
  bookTitle: string,
  dataDevolucao: string,
): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  try {
    const [year, month, day] = dataDevolucao.split('-').map(Number);
    const devolucaoDate = new Date(year, month - 1, day, 8, 0, 0); // 8h da manhã

    // Só agendar se ainda está no futuro
    if (devolucaoDate <= new Date()) return null;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔴 Devolução Hoje!',
        body: `"${bookTitle}" deve ser devolvido hoje. Evite multas por atraso!`,
        data: { type: 'devolucao_hoje', reservationId, bookTitle, url: '/(tabs)/my-reservations' } as NotificationData,
        sound: 'default',
        ...(Platform.OS === 'android' && { channelId: CHANNELS.DEVOLUCAO }),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: devolucaoDate,
      },
    });
    return id;
  } catch (e) {
    console.warn('[Notifications] scheduleNotifyDevolucaoHoje error:', e);
    return null;
  }
}

// ─── 5. Notificação imediata: reserva rejeitada ──────────────────────────────
export async function notifyReservaRejeitada(
  reservationId: string,
  bookTitle: string,
): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '❌ Reserva Não Aprovada',
        body: `Sua reserva de "${bookTitle}" não foi aprovada. Entre em contato com a biblioteca.`,
        data: { type: 'reserva_rejeitada', reservationId, bookTitle, url: '/(tabs)/my-reservations' } as NotificationData,
        sound: 'default',
        ...(Platform.OS === 'android' && { channelId: CHANNELS.RESERVAS }),
      },
      trigger: null,
    });
    return id;
  } catch (e) {
    console.warn('[Notifications] notifyReservaRejeitada error:', e);
    return null;
  }
}

// ─── Cancelar notificações de uma reserva específica ────────────────────────
export async function cancelNotificationsForReservation(
  notificationIds: string[],
): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Promise.all(
      notificationIds.map(id => Notifications.cancelScheduledNotificationAsync(id))
    );
  } catch (e) {
    console.warn('[Notifications] cancelNotificationsForReservation error:', e);
  }
}

// ─── Cancelar todas as notificações agendadas ────────────────────────────────
export async function cancelAllScheduledNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (e) {
    console.warn('[Notifications] cancelAllScheduledNotifications error:', e);
  }
}

// ─── Obter badge count ───────────────────────────────────────────────────────
export async function getBadgeCount(): Promise<number> {
  if (Platform.OS === 'web') return 0;
  return await Notifications.getBadgeCountAsync();
}

// ─── Resetar badge ───────────────────────────────────────────────────────────
export async function resetBadge(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.setBadgeCountAsync(0);
}
