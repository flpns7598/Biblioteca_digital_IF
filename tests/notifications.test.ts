import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── Mock do expo-notifications ─────────────────────────────────────────────
const scheduledNotifications: { id: string; content: Record<string, unknown>; trigger: unknown }[] = [];
const cancelledIds: string[] = [];
let badgeCount = 0;
let permissionStatus = 'granted';

vi.mock('expo-notifications', () => ({
  setNotificationHandler: vi.fn(),
  setNotificationChannelAsync: vi.fn().mockResolvedValue(undefined),
  getPermissionsAsync: vi.fn().mockImplementation(async () => ({ status: permissionStatus })),
  requestPermissionsAsync: vi.fn().mockImplementation(async () => ({ status: permissionStatus })),
  scheduleNotificationAsync: vi.fn().mockImplementation(async ({ content, trigger }) => {
    const id = `notif-${Date.now()}-${Math.random()}`;
    scheduledNotifications.push({ id, content, trigger });
    return id;
  }),
  cancelScheduledNotificationAsync: vi.fn().mockImplementation(async (id: string) => {
    cancelledIds.push(id);
  }),
  cancelAllScheduledNotificationsAsync: vi.fn().mockResolvedValue(undefined),
  getBadgeCountAsync: vi.fn().mockImplementation(async () => badgeCount),
  setBadgeCountAsync: vi.fn().mockImplementation(async (count: number) => { badgeCount = count; }),
  AndroidImportance: { MAX: 5, HIGH: 4, DEFAULT: 3 },
  SchedulableTriggerInputTypes: { TIME_INTERVAL: 'timeInterval', DATE: 'date' },
  addNotificationReceivedListener: vi.fn().mockReturnValue({ remove: vi.fn() }),
  addNotificationResponseReceivedListener: vi.fn().mockReturnValue({ remove: vi.fn() }),
  getLastNotificationResponse: vi.fn().mockReturnValue(null),
}));

vi.mock('react-native', () => ({
  Platform: { OS: 'android' },
}));

// ─── Importar após os mocks ──────────────────────────────────────────────────
import {
  setupNotificationChannels,
  requestNotificationPermissions,
  notifyReservaConfirmada,
  notifyReservaAprovada,
  notifyReservaRejeitada,
  scheduleNotifyDevolucaoAmanha,
  scheduleNotifyDevolucaoHoje,
  cancelNotificationsForReservation,
  resetBadge,
  getBadgeCount,
} from '../services/NotificationService';

// ─── Testes ──────────────────────────────────────────────────────────────────

describe('NotificationService — Configuração', () => {
  it('deve configurar canais Android sem erros', async () => {
    await expect(setupNotificationChannels()).resolves.toBeUndefined();
  });

  it('deve retornar true quando permissão já está concedida', async () => {
    permissionStatus = 'granted';
    const result = await requestNotificationPermissions();
    expect(result).toBe(true);
  });

  it('deve retornar false quando permissão é negada', async () => {
    permissionStatus = 'denied';
    const result = await requestNotificationPermissions();
    expect(result).toBe(false);
    permissionStatus = 'granted'; // restaurar
  });
});

describe('NotificationService — Notificações Imediatas', () => {
  beforeEach(() => {
    scheduledNotifications.length = 0;
  });

  it('deve agendar notificação de reserva confirmada', async () => {
    const id = await notifyReservaConfirmada('res-1', 'Algoritmos', '2026-07-01');
    expect(id).toBeTruthy();
    expect(scheduledNotifications.length).toBe(1);
    expect(scheduledNotifications[0].content.title).toContain('Confirmada');
    expect(scheduledNotifications[0].content.body).toContain('Algoritmos');
    expect(scheduledNotifications[0].trigger).toBeNull();
  });

  it('deve agendar notificação de reserva aprovada', async () => {
    const id = await notifyReservaAprovada('res-2', 'Cálculo Vol. 1', '2026-07-15', 14);
    expect(id).toBeTruthy();
    expect(scheduledNotifications.length).toBe(1);
    expect(scheduledNotifications[0].content.title).toContain('Aprovada');
    expect(scheduledNotifications[0].content.body).toContain('14 dias');
    expect(scheduledNotifications[0].trigger).toBeNull();
  });

  it('deve agendar notificação de reserva rejeitada', async () => {
    const id = await notifyReservaRejeitada('res-3', 'Redes de Computadores');
    expect(id).toBeTruthy();
    expect(scheduledNotifications.length).toBe(1);
    expect(scheduledNotifications[0].content.title).toContain('Não Aprovada');
    expect(scheduledNotifications[0].content.body).toContain('Redes de Computadores');
  });

  it('notificação de reserva confirmada deve ter data no body', async () => {
    await notifyReservaConfirmada('res-4', 'Química Geral', '2026-08-10');
    // O body deve mencionar "aguarda aprovação"
    expect(scheduledNotifications[0].content.body).toContain('aguarda aprovação');
  });
});

describe('NotificationService — Notificações Agendadas', () => {
  beforeEach(() => {
    scheduledNotifications.length = 0;
  });

  it('deve retornar null para data de devolução no passado (amanhã)', async () => {
    const id = await scheduleNotifyDevolucaoAmanha('res-5', 'Livro Antigo', '2020-01-01');
    expect(id).toBeNull();
    expect(scheduledNotifications.length).toBe(0);
  });

  it('deve retornar null para data de devolução no passado (hoje)', async () => {
    const id = await scheduleNotifyDevolucaoHoje('res-6', 'Livro Antigo', '2020-01-01');
    expect(id).toBeNull();
    expect(scheduledNotifications.length).toBe(0);
  });

  it('deve agendar lembrete de devolução amanhã para data futura', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    const dateStr = futureDate.toISOString().split('T')[0];
    const id = await scheduleNotifyDevolucaoAmanha('res-7', 'Livro Futuro', dateStr);
    expect(id).toBeTruthy();
    expect(scheduledNotifications.length).toBe(1);
    expect(scheduledNotifications[0].content.title).toContain('Amanhã');
  });

  it('deve agendar lembrete de devolução hoje para data futura', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    const dateStr = futureDate.toISOString().split('T')[0];
    const id = await scheduleNotifyDevolucaoHoje('res-8', 'Livro Futuro', dateStr);
    expect(id).toBeTruthy();
    expect(scheduledNotifications.length).toBe(1);
    expect(scheduledNotifications[0].content.title).toContain('Hoje');
  });
});

describe('NotificationService — Cancelamento e Badge', () => {
  beforeEach(() => {
    cancelledIds.length = 0;
    badgeCount = 5;
  });

  it('deve cancelar múltiplas notificações por ID', async () => {
    await cancelNotificationsForReservation(['id-1', 'id-2', 'id-3']);
    expect(cancelledIds).toContain('id-1');
    expect(cancelledIds).toContain('id-2');
    expect(cancelledIds).toContain('id-3');
  });

  it('deve resetar o badge para zero', async () => {
    await resetBadge();
    const count = await getBadgeCount();
    expect(count).toBe(0);
  });

  it('deve retornar o badge count atual', async () => {
    badgeCount = 3;
    const count = await getBadgeCount();
    expect(count).toBe(3);
  });
});

describe('NotificationService — Dados da Notificação', () => {
  beforeEach(() => {
    scheduledNotifications.length = 0;
  });

  it('notificação de reserva confirmada deve ter data correta no data payload', async () => {
    await notifyReservaConfirmada('res-10', 'Algoritmos', '2026-07-01');
    const notif = scheduledNotifications[0];
    const data = notif.content.data as Record<string, unknown>;
    expect(data.type).toBe('reserva_confirmada');
    expect(data.reservationId).toBe('res-10');
    expect(data.bookTitle).toBe('Algoritmos');
    expect(data.url).toBe('/(tabs)/my-reservations');
  });

  it('notificação de aprovação deve ter tipo correto', async () => {
    await notifyReservaAprovada('res-11', 'Cálculo', '2026-07-20', 7);
    const data = scheduledNotifications[0].content.data as Record<string, unknown>;
    expect(data.type).toBe('reserva_aprovada');
  });

  it('notificação de rejeição deve ter tipo correto', async () => {
    await notifyReservaRejeitada('res-12', 'Química');
    const data = scheduledNotifications[0].content.data as Record<string, unknown>;
    expect(data.type).toBe('reserva_rejeitada');
  });
});
