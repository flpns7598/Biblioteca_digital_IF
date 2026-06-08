import React, { useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useLibrary } from '@/context/LibraryContext';
import { books, Reservation } from '@/data/mockData';

function ReservationCard({ reservation, colors }: { reservation: Reservation; colors: any }) {
  const book = books.find(b => b.id === reservation.bookId);
  const statusConfig: Record<string, { label: string; bg: string; text: string; border: string }> = {
    aprovado: { label: 'Empréstimo Ativo', bg: '#DCFCE7', text: '#15803D', border: '#22C55E' },
    pendente: { label: 'Aguardando Aprovação', bg: '#FEF9C3', text: '#854D0E', border: '#F59E0B' },
    devolvido: { label: 'Devolvido', bg: '#DBEAFE', text: '#1D4ED8', border: '#3B82F6' },
    rejeitado: { label: 'Rejeitado', bg: '#FEE2E2', text: '#DC2626', border: '#EF4444' },
  };
  const cfg = statusConfig[reservation.status] || statusConfig.pendente;

  return (
    <View style={{
      backgroundColor: colors.surface, borderRadius: 12, padding: 16, marginBottom: 12,
      borderLeftWidth: 4, borderLeftColor: cfg.border,
      borderWidth: 1, borderColor: colors.border,
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground, flex: 1, marginRight: 8 }} numberOfLines={2}>
          {book?.title || 'Livro não encontrado'}
        </Text>
        <View style={{ backgroundColor: cfg.bg, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: cfg.text }}>{cfg.label}</Text>
        </View>
      </View>

      <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>
        {book?.author}
      </Text>

      {reservation.status === 'aprovado' && (
        <View style={{ backgroundColor: '#DCFCE7', borderRadius: 8, padding: 10, marginTop: 8 }}>
          <Text style={{ fontSize: 13, color: '#15803D', fontWeight: '600' }}>
            Você pode retirar o livro na biblioteca.
          </Text>
          {reservation.dataDevolucao && (
            <Text style={{ fontSize: 12, color: '#15803D', marginTop: 2 }}>
              Devolva até {reservation.dataDevolucao} ({reservation.prazoSelecionado} dias)
            </Text>
          )}
          {reservation.dataEmprestimo && (
            <Text style={{ fontSize: 12, color: '#15803D', marginTop: 2 }}>
              Empréstimo: {reservation.dataEmprestimo}
            </Text>
          )}
        </View>
      )}

      {reservation.status === 'pendente' && (
        <View style={{ backgroundColor: '#FEF9C3', borderRadius: 8, padding: 10, marginTop: 8 }}>
          <Text style={{ fontSize: 13, color: '#854D0E' }}>
            Sua reserva está sendo analisada pelo administrador.
          </Text>
          <Text style={{ fontSize: 12, color: '#854D0E', marginTop: 2 }}>
            Reservado em: {reservation.dataReserva}
          </Text>
        </View>
      )}

      {(reservation.status === 'devolvido' || reservation.status === 'rejeitado') && (
        <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4 }}>
          Data da reserva: {reservation.dataReserva}
        </Text>
      )}
    </View>
  );
}

export default function MyReservationsScreen() {
  const colors = useColors();
  const { reservations, refreshReservations } = useLibrary();

  useEffect(() => {
    const interval = setInterval(() => {
      refreshReservations();
    }, 2000);
    return () => clearInterval(interval);
  }, [refreshReservations]);

  const ativos = reservations.filter(r => r.status === 'aprovado');
  const pendentes = reservations.filter(r => r.status === 'pendente');
  const historico = reservations.filter(r => r.status === 'devolvido' || r.status === 'rejeitado');

  if (reservations.length === 0) {
    return (
      <ScreenContainer containerClassName="bg-background">
        {/* Header */}
        <View style={{ backgroundColor: '#009639', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
          <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Minhas Reservas</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
          <Ionicons name="time-outline" size={56} color={colors.muted} />
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground, marginTop: 16, textAlign: 'center' }}>
            Você ainda não tem reservas
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted, marginTop: 8, textAlign: 'center' }}>
            Explore o acervo e reserve um livro físico.
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)' as Href)}
            style={{
              backgroundColor: '#009639', borderRadius: 10, height: 48,
              paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center', marginTop: 24,
            }}
          >
            <Text style={{ color: 'white', fontSize: 15, fontWeight: '700' }}>Explorar Livros</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={{ backgroundColor: '#009639', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Minhas Reservas</Text>
        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 }}>
          Atualiza automaticamente a cada 2 segundos
        </Text>
      </View>

      <FlatList
        data={[]}
        renderItem={null}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListHeaderComponent={
          <View>
            {/* Empréstimos Ativos */}
            {ativos.length > 0 && (
              <View style={{ marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <View style={{ width: 4, height: 20, backgroundColor: '#22C55E', borderRadius: 2, marginRight: 8 }} />
                  <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>
                    Empréstimos Ativos ({ativos.length})
                  </Text>
                </View>
                {ativos.map(r => <ReservationCard key={r.id} reservation={r} colors={colors} />)}
              </View>
            )}

            {/* Aguardando Aprovação */}
            {pendentes.length > 0 && (
              <View style={{ marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <View style={{ width: 4, height: 20, backgroundColor: '#F59E0B', borderRadius: 2, marginRight: 8 }} />
                  <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>
                    Aguardando Aprovação ({pendentes.length})
                  </Text>
                </View>
                {pendentes.map(r => <ReservationCard key={r.id} reservation={r} colors={colors} />)}
              </View>
            )}

            {/* Histórico */}
            {historico.length > 0 && (
              <View style={{ marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <View style={{ width: 4, height: 20, backgroundColor: '#3B82F6', borderRadius: 2, marginRight: 8 }} />
                  <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>
                    Histórico ({historico.length})
                  </Text>
                </View>
                {historico.map(r => <ReservationCard key={r.id} reservation={r} colors={colors} />)}
              </View>
            )}
          </View>
        }
      />
    </ScreenContainer>
  );
}
