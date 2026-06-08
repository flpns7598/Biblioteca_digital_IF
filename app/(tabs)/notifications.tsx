import React, { useCallback, useState } from 'react';
import {
  View, Text, TouchableOpacity, FlatList, Alert, Platform, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useNotifications, NotificationHistoryItem } from '@/context/NotificationContext';
import { useLibrary } from '@/context/LibraryContext';
import { books } from '@/data/mockData';

// ─── Ícone e cor por tipo de notificação ────────────────────────────────────
function getNotifStyle(type: NotificationHistoryItem['data']['type']): {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
} {
  switch (type) {
    case 'reserva_confirmada':
      return { icon: 'bookmark', color: '#1D4ED8', bg: '#DBEAFE' };
    case 'reserva_aprovada':
      return { icon: 'checkmark-circle', color: '#15803D', bg: '#DCFCE7' };
    case 'reserva_rejeitada':
      return { icon: 'close-circle', color: '#DC2626', bg: '#FEE2E2' };
    case 'devolucao_amanha':
      return { icon: 'time', color: '#B45309', bg: '#FEF3C7' };
    case 'devolucao_hoje':
      return { icon: 'alert-circle', color: '#DC2626', bg: '#FEE2E2' };
    default:
      return { icon: 'notifications', color: '#009639', bg: '#DCFCE7' };
  }
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMs / 3600000);
  const diffD = Math.floor(diffMs / 86400000);
  if (diffMin < 1) return 'Agora mesmo';
  if (diffMin < 60) return `Há ${diffMin} min`;
  if (diffH < 24) return `Há ${diffH}h`;
  if (diffD === 1) return 'Ontem';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

type Tab = 'alertas' | 'favoritos' | 'reservados';

export default function NotificationsScreen() {
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<Tab>('alertas');
  const {
    history,
    unreadCount,
    permissionGranted,
    markAllAsRead,
    markAsRead,
    clearHistory,
    requestPermission,
  } = useNotifications();
  const { favorites, removeFavorite, reservations, cancelReservation } = useLibrary();

  const favBooks = books.filter(b => favorites.includes(b.id));
  const resBooks = reservations.map(r => ({
    reservation: r,
    book: books.find(b => b.id === r.bookId),
  })).filter(x => x.book);

  const statusColors: Record<string, { bg: string; text: string; label: string }> = {
    pendente: { bg: '#FEF9C3', text: '#854D0E', label: 'Aguardando' },
    aprovado: { bg: '#DCFCE7', text: '#15803D', label: 'Disponível' },
    devolvido: { bg: '#F3F4F6', text: '#6B7280', label: 'Devolvido' },
    rejeitado: { bg: '#FEE2E2', text: '#DC2626', label: 'Rejeitado' },
  };

  const handleRequestPermission = useCallback(async () => {
    const granted = await requestPermission();
    if (!granted) {
      Alert.alert(
        'Permissão Necessária',
        'Para receber alertas de reservas e prazos de devolução, ative as notificações nas configurações do dispositivo.',
        [{ text: 'OK' }]
      );
    }
  }, [requestPermission]);

  const handleClearHistory = useCallback(() => {
    Alert.alert(
      'Limpar Histórico',
      'Deseja remover todas as notificações do histórico?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Limpar', style: 'destructive', onPress: clearHistory },
      ]
    );
  }, [clearHistory]);

  const renderNotif = useCallback(({ item }: { item: NotificationHistoryItem }) => {
    const style = getNotifStyle(item.data.type);
    return (
      <TouchableOpacity
        onPress={() => markAsRead(item.id)}
        style={{
          flexDirection: 'row', alignItems: 'flex-start',
          padding: 14, marginHorizontal: 16, marginBottom: 8,
          backgroundColor: colors.surface, borderRadius: 12,
          borderWidth: item.read ? 1 : 2,
          borderColor: item.read ? colors.border : style.color + '60',
          borderLeftWidth: 4, borderLeftColor: style.color,
        }}
        activeOpacity={0.75}
      >
        <View style={{
          width: 40, height: 40, borderRadius: 20,
          backgroundColor: style.bg, alignItems: 'center', justifyContent: 'center',
          marginRight: 12, flexShrink: 0,
        }}>
          <Ionicons name={style.icon} size={20} color={style.color} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
            <Text style={{
              fontSize: 14, fontWeight: item.read ? '500' : '700',
              color: colors.foreground, flex: 1, marginRight: 8,
            }} numberOfLines={1}>
              {item.title}
            </Text>
            {!item.read && (
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: style.color, flexShrink: 0 }} />
            )}
          </View>
          <Text style={{ fontSize: 13, color: colors.muted, lineHeight: 18, marginBottom: 4 }} numberOfLines={2}>
            {item.body}
          </Text>
          <Text style={{ fontSize: 11, color: colors.muted }}>{formatDate(item.receivedAt)}</Text>
        </View>
      </TouchableOpacity>
    );
  }, [colors, markAsRead]);

  const tabs: { id: Tab; label: string; icon: keyof typeof Ionicons.glyphMap; badge?: number }[] = [
    { id: 'alertas', label: 'Alertas', icon: 'notifications-outline', badge: unreadCount },
    { id: 'favoritos', label: 'Favoritos', icon: 'heart-outline' },
    { id: 'reservados', label: 'Reservados', icon: 'bookmark-outline' },
  ];

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={{
        backgroundColor: '#009639', paddingHorizontal: 16, paddingVertical: 16,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <View>
          <Text style={{ color: 'white', fontSize: 20, fontWeight: '700' }}>Notificações</Text>
          {unreadCount > 0 && (
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 }}>
              {unreadCount} não lida{unreadCount > 1 ? 's' : ''}
            </Text>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {unreadCount > 0 && (
            <TouchableOpacity
              onPress={markAllAsRead}
              style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 }}
            >
              <Text style={{ color: 'white', fontSize: 13, fontWeight: '600' }}>Marcar lidas</Text>
            </TouchableOpacity>
          )}
          {history.length > 0 && activeTab === 'alertas' && (
            <TouchableOpacity
              onPress={handleClearHistory}
              style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8, padding: 6 }}
            >
              <Ionicons name="trash-outline" size={18} color="white" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Banner de permissão */}
      {!permissionGranted && Platform.OS !== 'web' && (
        <TouchableOpacity
          onPress={handleRequestPermission}
          style={{
            backgroundColor: '#FEF3C7', borderBottomWidth: 1, borderBottomColor: '#FDE68A',
            paddingHorizontal: 16, paddingVertical: 12,
            flexDirection: 'row', alignItems: 'center',
          }}
        >
          <Ionicons name="notifications-off-outline" size={20} color="#B45309" style={{ marginRight: 10 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#92400E' }}>Notificações desativadas</Text>
            <Text style={{ fontSize: 12, color: '#B45309', marginTop: 1 }}>
              Toque aqui para ativar alertas de reservas e devoluções
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#B45309" />
        </TouchableOpacity>
      )}

      {/* Tabs */}
      <View style={{
        flexDirection: 'row', backgroundColor: colors.surface,
        borderBottomWidth: 1, borderBottomColor: colors.border,
      }}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.id}
            onPress={() => setActiveTab(tab.id)}
            style={{
              flex: 1, alignItems: 'center', paddingVertical: 12,
              borderBottomWidth: 2,
              borderBottomColor: activeTab === tab.id ? '#009639' : 'transparent',
            }}
          >
            <View style={{ position: 'relative' }}>
              <Ionicons name={tab.icon} size={18} color={activeTab === tab.id ? '#009639' : colors.muted} />
              {tab.badge && tab.badge > 0 ? (
                <View style={{
                  position: 'absolute', top: -4, right: -6,
                  backgroundColor: '#EF4444', borderRadius: 6,
                  minWidth: 14, height: 14, alignItems: 'center', justifyContent: 'center',
                  paddingHorizontal: 2,
                }}>
                  <Text style={{ color: 'white', fontSize: 9, fontWeight: '700' }}>
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text style={{
              fontSize: 11, fontWeight: '600', marginTop: 2,
              color: activeTab === tab.id ? '#009639' : colors.muted,
            }}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Aba: Alertas (histórico real de notificações) */}
      {activeTab === 'alertas' && (
        history.length === 0 ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
            <View style={{
              width: 80, height: 80, borderRadius: 40,
              backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
              alignItems: 'center', justifyContent: 'center', marginBottom: 16,
            }}>
              <Ionicons name="notifications-outline" size={36} color={colors.muted} />
            </View>
            <Text style={{ fontSize: 17, fontWeight: '700', color: colors.foreground, marginBottom: 8 }}>
              Nenhum alerta ainda
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 }}>
              Você receberá alertas quando suas reservas forem aprovadas e quando os prazos de devolução estiverem próximos.
            </Text>
            <View style={{
              marginTop: 24, width: '100%', backgroundColor: colors.surface,
              borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 16,
            }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.foreground, marginBottom: 10 }}>
                Tipos de alertas
              </Text>
              {[
                { icon: 'bookmark' as const, color: '#1D4ED8', bg: '#DBEAFE', label: 'Reserva confirmada' },
                { icon: 'checkmark-circle' as const, color: '#15803D', bg: '#DCFCE7', label: 'Reserva aprovada' },
                { icon: 'time' as const, color: '#B45309', bg: '#FEF3C7', label: 'Devolução amanhã' },
                { icon: 'alert-circle' as const, color: '#DC2626', bg: '#FEE2E2', label: 'Devolução hoje' },
                { icon: 'close-circle' as const, color: '#DC2626', bg: '#FEE2E2', label: 'Reserva não aprovada' },
              ].map((item, i, arr) => (
                <View key={i} style={{
                  flexDirection: 'row', alignItems: 'center',
                  marginBottom: i < arr.length - 1 ? 10 : 0,
                }}>
                  <View style={{
                    width: 28, height: 28, borderRadius: 14,
                    backgroundColor: item.bg, alignItems: 'center', justifyContent: 'center', marginRight: 10,
                  }}>
                    <Ionicons name={item.icon} size={14} color={item.color} />
                  </View>
                  <Text style={{ fontSize: 13, color: colors.foreground }}>{item.label}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <FlatList
            data={history}
            keyExtractor={item => item.id}
            renderItem={renderNotif}
            contentContainerStyle={{ paddingTop: 12, paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
          />
        )
      )}

      {/* Aba: Favoritos */}
      {activeTab === 'favoritos' && (
        <FlatList
          data={favBooks}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          renderItem={({ item }) => (
            <View style={{
              backgroundColor: colors.surface, borderRadius: 12, padding: 12, marginBottom: 10,
              flexDirection: 'row', alignItems: 'center',
              borderWidth: 1, borderColor: colors.border,
            }}>
              <Image
                source={{ uri: item.cover }}
                style={{ width: 56, height: 76, borderRadius: 6, marginRight: 12 }}
                resizeMode="cover"
              />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }} numberOfLines={2}>{item.title}</Text>
                <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{item.author}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                  <View style={{
                    backgroundColor: item.type === 'PDF' ? '#DBEAFE' : '#DCFCE7',
                    borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2,
                  }}>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: item.type === 'PDF' ? '#1D4ED8' : '#15803D' }}>
                      {item.type}
                    </Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity onPress={() => removeFavorite(item.id)} style={{ padding: 8 }}>
                <Ionicons name="close-circle" size={22} color="#EF4444" />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingVertical: 48 }}>
              <Ionicons name="heart-outline" size={48} color={colors.muted} />
              <Text style={{ fontSize: 16, color: colors.muted, marginTop: 12 }}>Nenhum livro favoritado</Text>
            </View>
          }
        />
      )}

      {/* Aba: Reservados */}
      {activeTab === 'reservados' && (
        <FlatList
          data={resBooks}
          keyExtractor={item => item.reservation.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          renderItem={({ item }) => {
            const sc = statusColors[item.reservation.status] || statusColors.pendente;
            return (
              <View style={{
                backgroundColor: colors.surface, borderRadius: 12, padding: 12, marginBottom: 10,
                flexDirection: 'row', alignItems: 'center',
                borderWidth: 1, borderColor: colors.border,
              }}>
                <Image
                  source={{ uri: item.book!.cover }}
                  style={{ width: 56, height: 76, borderRadius: 6, marginRight: 12 }}
                  resizeMode="cover"
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }} numberOfLines={2}>{item.book!.title}</Text>
                  <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{item.book!.author}</Text>
                  <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>
                    Retirada: {item.reservation.dataRetirada} · {item.reservation.periodo} dias
                  </Text>
                  <View style={{
                    backgroundColor: sc.bg, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2,
                    alignSelf: 'flex-start', marginTop: 4,
                  }}>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: sc.text }}>{sc.label}</Text>
                  </View>
                </View>
                {item.reservation.status === 'pendente' && (
                  <TouchableOpacity onPress={() => cancelReservation(item.reservation.id)} style={{ padding: 8 }}>
                    <Ionicons name="close-circle" size={22} color="#EF4444" />
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingVertical: 48 }}>
              <Ionicons name="bookmark-outline" size={48} color={colors.muted} />
              <Text style={{ fontSize: 16, color: colors.muted, marginTop: 12 }}>Nenhum livro reservado</Text>
            </View>
          }
        />
      )}
    </ScreenContainer>
  );
}
