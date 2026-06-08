import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, Modal, ScrollView } from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { books, Reservation } from '@/data/mockData';
import {
  notifyReservaAprovada,
  notifyReservaRejeitada,
  scheduleNotifyDevolucaoAmanha,
  scheduleNotifyDevolucaoHoje,
  cancelNotificationsForReservation,
} from '@/services/NotificationService';

type TabType = 'todas' | 'pendente' | 'aprovado' | 'devolvido';

export default function GerenciarEmprestimosScreen() {
  const colors = useColors();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('todas');
  const [approveTarget, setApproveTarget] = useState<Reservation | null>(null);
  const [returnTarget, setReturnTarget] = useState<Reservation | null>(null);
  const [approvePrazo, setApprovePrazo] = useState<7 | 14>(7);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    loadReservations();
    const interval = setInterval(loadReservations, 2000);
    return () => clearInterval(interval);
  }, []);

  const loadReservations = async () => {
    const stored = await AsyncStorage.getItem('reservations');
    if (stored) setReservations(JSON.parse(stored));
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const saveReservations = async (updated: Reservation[]) => {
    setReservations(updated);
    await AsyncStorage.setItem('reservations', JSON.stringify(updated));
  };

  const handleApprove = async () => {
    if (!approveTarget) return;
    const today = new Date();
    const devDate = new Date(today);
    devDate.setDate(devDate.getDate() + approvePrazo);
    const dataDevolucao = devDate.toISOString().split('T')[0];
    const updated = reservations.map(r => r.id === approveTarget.id ? {
      ...r,
      status: 'aprovado' as const,
      dataEmprestimo: today.toISOString().split('T')[0],
      dataDevolucao,
      prazoSelecionado: approvePrazo,
    } : r);
    await saveReservations(updated);

    // Notificar o usuário sobre a aprovação
    const book = books.find(b => b.id === approveTarget.bookId);
    if (book) {
      await notifyReservaAprovada(approveTarget.id, book.title, dataDevolucao, approvePrazo);
      // Agendar lembretes de devolução
      const idAmanha = await scheduleNotifyDevolucaoAmanha(approveTarget.id, book.title, dataDevolucao);
      const idHoje = await scheduleNotifyDevolucaoHoje(approveTarget.id, book.title, dataDevolucao);
      // Salvar IDs das notificações agendadas junto à reserva
      const notifIds = [idAmanha, idHoje].filter(Boolean) as string[];
      if (notifIds.length > 0) {
        const withNotifs = updated.map(r => r.id === approveTarget.id
          ? { ...r, notificationIds: notifIds }
          : r
        );
        await saveReservations(withNotifs);
      }
    }

    setApproveTarget(null);
    showToast('Empréstimo aprovado! Usuário notificado.');
  };

  const handleReject = async (reservation: Reservation) => {
    const updated = reservations.map(r => r.id === reservation.id ? { ...r, status: 'rejeitado' as const } : r);
    await saveReservations(updated);
    // Notificar o usuário sobre a rejeição
    const book = books.find(b => b.id === reservation.bookId);
    if (book) {
      await notifyReservaRejeitada(reservation.id, book.title);
    }
    showToast('Reserva rejeitada. Usuário notificado.');
  };

  const handleReturn = async () => {
    if (!returnTarget) return;
    // Cancelar notificações agendadas de devolução
    const target = reservations.find(r => r.id === returnTarget.id);
    if (target && (target as Reservation & { notificationIds?: string[] }).notificationIds) {
      await cancelNotificationsForReservation(
        (target as Reservation & { notificationIds: string[] }).notificationIds
      );
    }
    const updated = reservations.map(r => r.id === returnTarget.id ? { ...r, status: 'devolvido' as const } : r);
    await saveReservations(updated);
    setReturnTarget(null);
    showToast('Devolução registrada! Lembretes cancelados.');
  };

  const filtered = activeTab === 'todas' ? reservations : reservations.filter(r => r.status === activeTab);

  const tabs: { id: TabType; label: string; color: string }[] = [
    { id: 'todas', label: 'Todas', color: colors.foreground },
    { id: 'pendente', label: 'Pendentes', color: '#F59E0B' },
    { id: 'aprovado', label: 'Emprestadas', color: '#22C55E' },
    { id: 'devolvido', label: 'Devolvidas', color: '#3B82F6' },
  ];

  const statusBorder: Record<string, string> = {
    pendente: '#F59E0B',
    aprovado: '#22C55E',
    devolvido: '#3B82F6',
    rejeitado: '#EF4444',
  };

  const statusBadge: Record<string, { bg: string; text: string; label: string }> = {
    pendente: { bg: '#FEF9C3', text: '#854D0E', label: 'Pendente' },
    aprovado: { bg: '#DCFCE7', text: '#15803D', label: 'Emprestado' },
    devolvido: { bg: '#DBEAFE', text: '#1D4ED8', label: 'Devolvido' },
    rejeitado: { bg: '#FEE2E2', text: '#DC2626', label: 'Rejeitado' },
  };

  const emptyMessages: Record<TabType, string> = {
    todas: 'Nenhuma reserva encontrada',
    pendente: 'Nenhuma reserva pendente no momento',
    aprovado: 'Nenhum empréstimo ativo',
    devolvido: 'Nenhuma devolução registrada',
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      {toastMsg ? (
        <View style={{
          position: 'absolute', top: 60, left: 16, right: 16, zIndex: 999,
          backgroundColor: '#009639', borderRadius: 10, padding: 12,
          flexDirection: 'row', alignItems: 'center',
        }}>
          <Ionicons name="checkmark-circle" size={18} color="white" style={{ marginRight: 8 }} />
          <Text style={{ color: 'white', fontSize: 14, flex: 1 }}>{toastMsg}</Text>
        </View>
      ) : null}

      <View style={{ backgroundColor: '#009639', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
        <TouchableOpacity onPress={() => router.push('/admin' as Href)}
          style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <Ionicons name="arrow-back" size={20} color="white" />
          <Text style={{ color: 'white', fontSize: 14, marginLeft: 6 }}>Painel Administrativo</Text>
        </TouchableOpacity>
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Gerenciar Empréstimos</Text>
      </View>

      {/* Banner info */}
      <View style={{
        backgroundColor: '#DBEAFE', padding: 10, flexDirection: 'row', alignItems: 'center',
        borderBottomWidth: 1, borderBottomColor: '#BFDBFE',
      }}>
        <Ionicons name="information-circle-outline" size={16} color="#1D4ED8" style={{ marginRight: 6 }} />
        <Text style={{ fontSize: 12, color: '#1D4ED8', flex: 1 }}>
          Esta página atualiza automaticamente a cada 2 segundos para mostrar novas reservas dos usuários.
        </Text>
      </View>

      {/* Tabs */}
      <View style={{ flexDirection: 'row', backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        {tabs.map(tab => (
          <TouchableOpacity key={tab.id} onPress={() => setActiveTab(tab.id)}
            style={{
              flex: 1, alignItems: 'center', paddingVertical: 10,
              borderBottomWidth: 2, borderBottomColor: activeTab === tab.id ? '#009639' : 'transparent',
            }}>
            <Text style={{ fontSize: 11, fontWeight: '600', color: activeTab === tab.id ? '#009639' : colors.muted }}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        renderItem={({ item }) => {
          const book = books.find(b => b.id === item.bookId);
          const sb = statusBadge[item.status] || statusBadge.pendente;
          return (
            <View style={{
              backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginBottom: 12,
              borderLeftWidth: 4, borderLeftColor: statusBorder[item.status] || '#9CA3AF',
              borderWidth: 1, borderColor: colors.border,
            }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground, marginBottom: 8 }} numberOfLines={2}>
                {book?.title || 'Livro não encontrado'}
              </Text>

              {/* Info do usuário */}
              <View style={{
                backgroundColor: colors.background, borderRadius: 8, padding: 10, marginBottom: 8,
                flexDirection: 'row', alignItems: 'center',
              }}>
                <View style={{
                  width: 32, height: 32, borderRadius: 16,
                  backgroundColor: '#DCFCE7', alignItems: 'center', justifyContent: 'center', marginRight: 10,
                }}>
                  <Ionicons name="person-outline" size={16} color="#15803D" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground }}>{item.userName}</Text>
                  <Text style={{ fontSize: 12, color: colors.muted }}>{item.userEmail}</Text>
                </View>
                <View style={{ backgroundColor: sb.bg, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: sb.text }}>{sb.label}</Text>
                </View>
              </View>

              <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>
                Reservado em: {item.dataReserva} · Retirada: {item.dataRetirada} · {item.periodo} dias
              </Text>

              {item.status === 'aprovado' && (
                <View style={{ marginBottom: 8 }}>
                  <Text style={{ fontSize: 12, color: colors.muted }}>
                    Empréstimo: {item.dataEmprestimo} · Devolução: {item.dataDevolucao} ({item.prazoSelecionado} dias)
                  </Text>
                </View>
              )}

              {/* Botões de ação */}
              {item.status === 'pendente' && (
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                  <TouchableOpacity
                    onPress={() => { setApproveTarget(item); setApprovePrazo(7); }}
                    style={{ flex: 1, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#DCFCE7', borderWidth: 1, borderColor: '#BBF7D0' }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: '#15803D' }}>Aprovar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleReject(item)}
                    style={{ flex: 1, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FEE2E2', borderWidth: 1, borderColor: '#FECACA' }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: '#DC2626' }}>Rejeitar</Text>
                  </TouchableOpacity>
                </View>
              )}

              {item.status === 'aprovado' && (
                <TouchableOpacity
                  onPress={() => setReturnTarget(item)}
                  style={{ marginTop: 8, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#DBEAFE', borderWidth: 1, borderColor: '#BFDBFE' }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#1D4ED8' }}>Registrar Devolução</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: 48 }}>
            <Ionicons name="swap-horizontal-outline" size={48} color={colors.muted} />
            <Text style={{ fontSize: 16, color: colors.muted, marginTop: 12, textAlign: 'center' }}>
              {emptyMessages[activeTab]}
            </Text>
          </View>
        }
      />

      {/* Modal de Aprovação */}
      <Modal visible={!!approveTarget} transparent animationType="slide">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground, marginBottom: 8 }}>
              Aprovar Empréstimo
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, marginBottom: 16 }}>
              Selecione o prazo do empréstimo:
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
              {([7, 14] as const).map(p => {
                const devDate = new Date();
                devDate.setDate(devDate.getDate() + p);
                return (
                  <TouchableOpacity key={p} onPress={() => setApprovePrazo(p)}
                    style={{
                      flex: 1, padding: 12, borderRadius: 10, alignItems: 'center',
                      backgroundColor: approvePrazo === p ? '#009639' : colors.background,
                      borderWidth: 1.5, borderColor: approvePrazo === p ? '#009639' : colors.border,
                    }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: approvePrazo === p ? 'white' : colors.foreground }}>{p} dias</Text>
                    <Text style={{ fontSize: 11, color: approvePrazo === p ? 'rgba(255,255,255,0.8)' : colors.muted, marginTop: 2 }}>
                      Devolução: {devDate.toLocaleDateString('pt-BR')}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={() => setApproveTarget(null)}
                style={{ flex: 1, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleApprove}
                style={{ flex: 1, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#009639' }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>Aprovar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Devolução */}
      <Modal visible={!!returnTarget} transparent animationType="slide">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground, marginBottom: 8 }}>
              Registrar Devolução
            </Text>
            {returnTarget && (
              <View style={{ backgroundColor: colors.background, borderRadius: 10, padding: 12, marginBottom: 16 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.foreground }}>
                  {books.find(b => b.id === returnTarget.bookId)?.title}
                </Text>
                <Text style={{ fontSize: 13, color: colors.muted, marginTop: 4 }}>
                  Usuário: {returnTarget.userName}
                </Text>
                <Text style={{ fontSize: 13, color: colors.muted }}>
                  Empréstimo: {returnTarget.dataEmprestimo} · Devolução prevista: {returnTarget.dataDevolucao}
                </Text>
              </View>
            )}
            <Text style={{ fontSize: 14, color: colors.muted, marginBottom: 16 }}>
              Confirma o registro da devolução deste livro?
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={() => setReturnTarget(null)}
                style={{ flex: 1, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleReturn}
                style={{ flex: 1, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1D4ED8' }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>Confirmar Devolução</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
