import React, { useState } from 'react';
import { useResponsive } from '@/hooks/use-responsive';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  Modal, TextInput, Alert, Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useLibrary } from '@/context/LibraryContext';
import { useAuth } from '@/context/AuthContext';
import { books, categories, Reservation } from '@/data/mockData';
import { notifyReservaConfirmada } from '@/services/NotificationService';
import { useNotifications } from '@/context/NotificationContext';

export default function BookDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const { user } = useAuth();
  const { isFavorite, addFavorite, removeFavorite, addReservation, isBookAvailable } = useLibrary();
  const { permissionGranted, requestPermission } = useNotifications();
  const { isWide, sidePadding, maxContentWidth } = useResponsive();

  const book = books.find(b => b.id === id);
  const [showModal, setShowModal] = useState(false);
  const [reservaForm, setReservaForm] = useState({
    nome: user?.nome || '',
    email: user?.email || '',
    dataRetirada: '',
    periodo: 7 as 7 | 14,
  });
  const [reservaSuccess, setReservaSuccess] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  if (!book) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.foreground, fontSize: 16 }}>Livro não encontrado.</Text>
          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
            <Text style={{ color: '#009639', fontSize: 15 }}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const category = categories.find(c => c.id === book.category);
  const available = book.type === 'FÍSICO' ? isBookAvailable(book.id) : true;
  const favorited = isFavorite(book.id);

  const handleFavorite = async () => {
    if (favorited) {
      await removeFavorite(book.id);
      showToast('Removido dos favoritos.');
    } else {
      await addFavorite(book.id);
      showToast('Adicionado aos favoritos! Confira suas sugestões personalizadas.');
    }
  };

  const handleOpenPDF = () => {
    if (book.pdfUrl) {
      router.push({
        pathname: '/book/pdf/[id]',
        params: {
          id: book.id,
          url: encodeURIComponent(book.pdfUrl),
          title: encodeURIComponent(book.title),
        },
      });
    }
  };

  const handleReservar = async () => {
    if (!reservaForm.nome || !reservaForm.email || !reservaForm.dataRetirada) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios.');
      return;
    }
    const reservation: Reservation = {
      id: `res-${Date.now()}`,
      bookId: book.id,
      userId: user?.matricula || '',
      userName: reservaForm.nome,
      userEmail: reservaForm.email,
      dataRetirada: reservaForm.dataRetirada,
      periodo: reservaForm.periodo,
      status: 'pendente',
      dataReserva: new Date().toISOString().split('T')[0],
    };
    await addReservation(reservation);
    setReservaSuccess(true);
    showToast('Reserva realizada com sucesso!');
    // Notificação imediata de confirmação
    if (permissionGranted) {
      await notifyReservaConfirmada(reservation.id, book.title, reservaForm.dataRetirada);
    }
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Toast */}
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

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Wrapper responsivo */}
        <View style={{ maxWidth: maxContentWidth, alignSelf: 'center', width: '100%' as any }}>
        {/* Header */}
        <View style={{ backgroundColor: '#009639', paddingHorizontal: 16, paddingBottom: 16, paddingTop: 8 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}
          >
            <Ionicons name="arrow-back" size={22} color="white" />
            <Text style={{ color: 'white', fontSize: 15, marginLeft: 6, fontWeight: '500' }}>Voltar</Text>
          </TouchableOpacity>
          <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }} numberOfLines={2}>{book.title}</Text>
        </View>

        {/* Capa + Info */}
        <View style={{ padding: isWide ? sidePadding : 16, flexDirection: isWide ? 'row' : 'column', gap: isWide ? 32 : 0 }}>
          <View style={{ flexDirection: 'row', marginBottom: 20 }}>
            <Image
              source={{ uri: book.cover }}
              style={{ width: 120, height: 170, borderRadius: 10, marginRight: 16 }}
              resizeMode="cover"
              defaultSource={{ uri: 'https://via.placeholder.com/120x170/009639/FFFFFF?text=Livro' }}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground, marginBottom: 6 }}>
                {book.title}
              </Text>
              <Text style={{ fontSize: 14, color: colors.muted, marginBottom: 12 }}>{book.author}</Text>

              {/* Badges */}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                <View style={{
                  backgroundColor: book.type === 'PDF' ? '#DBEAFE' : '#DCFCE7',
                  borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3,
                }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: book.type === 'PDF' ? '#1D4ED8' : '#15803D' }}>
                    {book.type}
                  </Text>
                </View>
                {book.type === 'FÍSICO' && (
                  <View style={{
                    backgroundColor: available ? '#DCFCE7' : '#FEE2E2',
                    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3,
                    flexDirection: 'row', alignItems: 'center',
                  }}>
                    <Ionicons
                      name={available ? 'checkmark-circle' : 'close-circle'}
                      size={12}
                      color={available ? '#15803D' : '#DC2626'}
                      style={{ marginRight: 3 }}
                    />
                    <Text style={{ fontSize: 12, fontWeight: '600', color: available ? '#15803D' : '#DC2626' }}>
                      {available ? 'Disponível' : 'Indisponível'}
                    </Text>
                  </View>
                )}
              </View>

              {/* Detalhes */}
              <View style={{ gap: 4 }}>
                <Text style={{ fontSize: 12, color: colors.muted }}>
                  <Text style={{ fontWeight: '600' }}>Ano: </Text>{book.year}
                </Text>
                <Text style={{ fontSize: 12, color: colors.muted }}>
                  <Text style={{ fontWeight: '600' }}>ISBN: </Text>{book.isbn}
                </Text>
                {book.editora && (
                  <Text style={{ fontSize: 12, color: colors.muted }}>
                    <Text style={{ fontWeight: '600' }}>Editora: </Text>{book.editora}
                  </Text>
                )}
                <Text style={{ fontSize: 12, color: colors.muted }}>
                  <Text style={{ fontWeight: '600' }}>Categoria: </Text>{category?.name}
                </Text>
                {book.location && (
                  <Text style={{ fontSize: 12, color: colors.muted }}>
                    <Text style={{ fontWeight: '600' }}>Local: </Text>{book.location}
                  </Text>
                )}
              </View>
            </View>
          </View>

          {/* Resumo */}
          <View style={{
            backgroundColor: colors.surface, borderRadius: 12, padding: 16,
            borderWidth: 1, borderColor: colors.border, marginBottom: 20,
          }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground, marginBottom: 8 }}>
              Resumo
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, lineHeight: 22 }}>{book.summary}</Text>
          </View>

          {/* Botões de ação */}
          <View style={{ gap: 10 }}>
            {/* Favoritar */}
            <TouchableOpacity
              onPress={handleFavorite}
              style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                borderWidth: 1.5, borderColor: favorited ? '#EF4444' : colors.border,
                borderRadius: 10, height: 48,
                backgroundColor: favorited ? '#FEE2E2' : colors.surface,
              }}
              activeOpacity={0.75}
            >
              <Ionicons
                name={favorited ? 'heart' : 'heart-outline'}
                size={20}
                color={favorited ? '#EF4444' : colors.muted}
                style={{ marginRight: 8 }}
              />
              <Text style={{ fontSize: 15, fontWeight: '600', color: favorited ? '#EF4444' : colors.foreground }}>
                {favorited ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'}
              </Text>
            </TouchableOpacity>

            {/* PDF — Leitura in-app */}
            {book.type === 'PDF' && book.pdfUrl && (
              <TouchableOpacity
                onPress={handleOpenPDF}
                style={{
                  flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                  backgroundColor: '#1D4ED8', borderRadius: 10, height: 48,
                  gap: 8,
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="book-outline" size={20} color="white" />
                <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>Ler PDF no App</Text>
              </TouchableOpacity>
            )}

            {/* Reservar */}
            {book.type === 'FÍSICO' && (
              <TouchableOpacity
                onPress={() => { setReservaSuccess(false); setShowModal(true); }}
                disabled={!available}
                style={{
                  flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                  backgroundColor: available ? '#009639' : '#9CA3AF',
                  borderRadius: 10, height: 48,
                  opacity: available ? 1 : 0.6,
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="bookmark-outline" size={20} color="white" style={{ marginRight: 8 }} />
                <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>
                  {available ? 'Reservar Livro' : 'Livro Indisponível'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
        </View>{/* fim wrapper responsivo */}
      </ScrollView>

      {/* Modal de Reserva */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{
            backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
            padding: 24, maxHeight: '85%',
          }}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {!reservaSuccess ? (
                <>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground }}>
                      Reservar Livro
                    </Text>
                    <TouchableOpacity onPress={() => setShowModal(false)}>
                      <Ionicons name="close" size={24} color={colors.muted} />
                    </TouchableOpacity>
                  </View>

                  <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 16 }}>
                    Preencha os dados para reservar "{book.title}"
                  </Text>

                  {/* Nome */}
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground, marginBottom: 4 }}>Nome Completo *</Text>
                  <TextInput
                    style={{
                      borderWidth: 1.5, borderColor: colors.border, borderRadius: 8,
                      height: 44, paddingHorizontal: 12, color: colors.foreground,
                      backgroundColor: colors.background, marginBottom: 12, fontSize: 14,
                    }}
                    placeholder="Seu nome completo"
                    placeholderTextColor={colors.muted}
                    value={reservaForm.nome}
                    onChangeText={v => setReservaForm(f => ({ ...f, nome: v }))}
                  />

                  {/* Email */}
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground, marginBottom: 4 }}>Email *</Text>
                  <TextInput
                    style={{
                      borderWidth: 1.5, borderColor: colors.border, borderRadius: 8,
                      height: 44, paddingHorizontal: 12, color: colors.foreground,
                      backgroundColor: colors.background, marginBottom: 12, fontSize: 14,
                    }}
                    placeholder="seu@email.com"
                    placeholderTextColor={colors.muted}
                    value={reservaForm.email}
                    onChangeText={v => setReservaForm(f => ({ ...f, email: v }))}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />

                  {/* Data de retirada */}
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground, marginBottom: 4 }}>Data de Retirada *</Text>
                  <TextInput
                    style={{
                      borderWidth: 1.5, borderColor: colors.border, borderRadius: 8,
                      height: 44, paddingHorizontal: 12, color: colors.foreground,
                      backgroundColor: colors.background, marginBottom: 12, fontSize: 14,
                    }}
                    placeholder="AAAA-MM-DD"
                    placeholderTextColor={colors.muted}
                    value={reservaForm.dataRetirada}
                    onChangeText={v => setReservaForm(f => ({ ...f, dataRetirada: v }))}
                  />

                  {/* Período */}
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground, marginBottom: 8 }}>Período</Text>
                  <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
                    {([7, 14] as const).map(p => (
                      <TouchableOpacity
                        key={p}
                        onPress={() => setReservaForm(f => ({ ...f, periodo: p }))}
                        style={{
                          flex: 1, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
                          backgroundColor: reservaForm.periodo === p ? '#009639' : colors.background,
                          borderWidth: 1.5, borderColor: reservaForm.periodo === p ? '#009639' : colors.border,
                        }}
                      >
                        <Text style={{
                          fontSize: 14, fontWeight: '600',
                          color: reservaForm.periodo === p ? 'white' : colors.foreground,
                        }}>
                          {p} dias
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity
                      onPress={() => setShowModal(false)}
                      style={{
                        flex: 1, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
                        borderWidth: 1.5, borderColor: colors.border,
                      }}
                    >
                      <Text style={{ fontSize: 15, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleReservar}
                      style={{
                        flex: 1, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
                        backgroundColor: '#009639',
                      }}
                    >
                      <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>Confirmar</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                  <Ionicons name="checkmark-circle" size={56} color="#009639" style={{ marginBottom: 16 }} />
                  <Text style={{ fontSize: 20, fontWeight: '700', color: '#009639', marginBottom: 8 }}>
                    Reserva Realizada!
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center', marginBottom: 24 }}>
                    Sua reserva foi enviada e está aguardando aprovação do administrador.
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowModal(false)}
                    style={{
                      backgroundColor: '#009639', borderRadius: 10, height: 48,
                      paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: 'white', fontSize: 15, fontWeight: '700' }}>Fechar</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
