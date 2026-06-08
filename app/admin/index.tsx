import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, Platform, ActivityIndicator, Modal, TextInput, KeyboardAvoidingView } from 'react-native';
import { exportAcervo, ExportFiltro, filtrarLivrosPorPeriodo } from '@/services/ExportService';
import { books } from '@/data/mockData';
import { useResponsive } from '@/hooks/use-responsive';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useAuth } from '@/context/AuthContext';
import { contarNaoLidos } from '@/services/FeedbackService';

const ADMIN_CARDS = [
  {
    id: 'cadastrar-livro',
    title: 'Cadastrar Livro',
    description: 'Adicionar novo livro ao acervo',
    icon: 'book-outline',
    color: '#3B82F6',
    bg: '#DBEAFE',
    route: '/admin/cadastrar-livro',
  },
  {
    id: 'gerenciar-livros',
    title: 'Gerenciar Livros',
    description: 'Editar e excluir livros do acervo',
    icon: 'library-outline',
    color: '#8B5CF6',
    bg: '#EDE9FE',
    route: '/admin/gerenciar-livros',
  },
  {
    id: 'cadastrar-usuario',
    title: 'Cadastrar Usuário',
    description: 'Adicionar novo usuário ao sistema',
    icon: 'person-add-outline',
    color: '#22C55E',
    bg: '#DCFCE7',
    route: '/admin/cadastrar-usuario',
  },
  {
    id: 'gerenciar-usuarios',
    title: 'Gerenciar Usuários',
    description: 'Editar e excluir usuários',
    icon: 'people-outline',
    color: '#F59E0B',
    bg: '#FEF9C3',
    route: '/admin/gerenciar-usuarios',
  },
  {
    id: 'gerenciar-emprestimos',
    title: 'Gerenciar Empréstimos',
    description: 'Aprovar reservas e registrar devoluções',
    icon: 'swap-horizontal-outline',
    color: '#14B8A6',
    bg: '#CCFBF1',
    route: '/admin/gerenciar-emprestimos',
  },
  {
    id: 'feedbacks',
    title: 'Feedbacks',
    description: 'Ver mensagens e sugestões dos usuários',
    icon: 'chatbubble-ellipses-outline',
    color: '#7C3AED',
    bg: '#EDE9FE',
    route: '/admin/feedbacks',
  },
];

/** Valida formato DD/MM/AAAA e retorna ISO 'YYYY-MM-DD' ou null */
function parseDataBR(valor: string): string | null {
  const match = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [, d, m, y] = match;
  const date = new Date(`${y}-${m}-${d}`);
  if (isNaN(date.getTime())) return null;
  return `${y}-${m}-${d}`;
}

/** Formata DD/MM/AAAA enquanto o usuário digita */
function mascaraData(texto: string): string {
  const nums = texto.replace(/\D/g, '').substring(0, 8);
  if (nums.length <= 2) return nums;
  if (nums.length <= 4) return `${nums.slice(0, 2)}/${nums.slice(2)}`;
  return `${nums.slice(0, 2)}/${nums.slice(2, 4)}/${nums.slice(4)}`;
}

export default function AdminDashboard() {
  const colors = useColors();
  const { user, logout } = useAuth();
  const { isWide, sidePadding, maxContentWidth } = useResponsive();
  const [exporting, setExporting] = useState(false);
  const [feedbacksNaoLidos, setFeedbacksNaoLidos] = useState(0);

  // ── Modal de filtro de data ──────────────────────────────────────────────
  const [showFiltroModal, setShowFiltroModal] = useState(false);
  const [dataInicioTexto, setDataInicioTexto] = useState('');
  const [dataFimTexto, setDataFimTexto] = useState('');
  const [erroDataInicio, setErroDataInicio] = useState('');
  const [erroDataFim, setErroDataFim] = useState('');

  useEffect(() => {
    contarNaoLidos().then(setFeedbacksNaoLidos);
    const interval = setInterval(() => contarNaoLidos().then(setFeedbacksNaoLidos), 10000);
    return () => clearInterval(interval);
  }, []);

  const abrirFiltroExportacao = () => {
    setDataInicioTexto('');
    setDataFimTexto('');
    setErroDataInicio('');
    setErroDataFim('');
    setShowFiltroModal(true);
  };

  const confirmarExportacao = async () => {
    // Validar datas
    let inicio: string | undefined;
    let fim: string | undefined;
    let hasError = false;

    if (dataInicioTexto.trim()) {
      const parsed = parseDataBR(dataInicioTexto.trim());
      if (!parsed) {
        setErroDataInicio('Data inválida. Use o formato DD/MM/AAAA.');
        hasError = true;
      } else {
        setErroDataInicio('');
        inicio = parsed;
      }
    } else {
      setErroDataInicio('');
    }

    if (dataFimTexto.trim()) {
      const parsed = parseDataBR(dataFimTexto.trim());
      if (!parsed) {
        setErroDataFim('Data inválida. Use o formato DD/MM/AAAA.');
        hasError = true;
      } else {
        setErroDataFim('');
        fim = parsed;
      }
    } else {
      setErroDataFim('');
    }

    if (hasError) return;

    // Verificar se há livros no período
    const filtro: ExportFiltro = { dataInicio: inicio, dataFim: fim };
    const livrosFiltrados = filtrarLivrosPorPeriodo(books, filtro);
    if (livrosFiltrados.length === 0) {
      Alert.alert(
        'Nenhum livro encontrado',
        'Não há livros cadastrados no período selecionado. Ajuste as datas e tente novamente.',
        [{ text: 'OK' }]
      );
      return;
    }

    setShowFiltroModal(false);
    setExporting(true);
    try {
      await exportAcervo(books, filtro);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível exportar o acervo.');
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair', style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={{ backgroundColor: '#009639', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{
              width: 40, height: 40, borderRadius: 20,
              backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 10,
            }}>
              <Ionicons name="shield-checkmark-outline" size={22} color="white" />
            </View>
            <View>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '500' }}>
                Painel Administrativo
              </Text>
              <Text style={{ color: 'white', fontSize: 16, fontWeight: '700' }}>
                Biblioteca Digital IFTO
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)' as Href)}
              style={{ padding: 8 }}
            >
              <Ionicons name="home-outline" size={22} color="white" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLogout} style={{ padding: 8 }}>
              <Ionicons name="log-out-outline" size={22} color="white" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 8, padding: 10, marginTop: 10 }}>
          <Text style={{ color: 'white', fontSize: 13 }}>
            Bem-vindo, <Text style={{ fontWeight: '700' }}>{user?.nome || 'Administrador'}</Text>
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: sidePadding, paddingBottom: 32 }}>
        <View style={{ maxWidth: maxContentWidth, alignSelf: 'center', width: '100%' as any }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground, marginBottom: 16 }}>
          Gerenciamento
        </Text>

        {/* Grid responsivo: 2 colunas na web, 1 no mobile */}
        <View style={{ flexDirection: isWide ? 'row' : 'column', flexWrap: isWide ? 'wrap' : undefined, gap: 12 }}>
        {ADMIN_CARDS.map(card => (
          <TouchableOpacity
            key={card.id}
            onPress={() => router.push(card.route as Href)}
            style={{
              backgroundColor: colors.surface, borderRadius: 14, padding: 16,
              flexDirection: 'row', alignItems: 'center',
              borderWidth: 1, borderColor: colors.border,
              shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
              ...(isWide ? { width: '47%' as any } : {}),
            }}
            activeOpacity={0.75}
          >
            <View style={{
              width: 52, height: 52, borderRadius: 14,
              backgroundColor: card.bg, alignItems: 'center', justifyContent: 'center', marginRight: 14,
            }}>
              <Ionicons name={card.icon as any} size={26} color={card.color} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>{card.title}</Text>
                {card.id === 'feedbacks' && feedbacksNaoLidos > 0 && (
                  <View style={{
                    backgroundColor: '#EF4444', borderRadius: 10,
                    minWidth: 20, height: 20, paddingHorizontal: 5,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{ color: 'white', fontSize: 11, fontWeight: '800', lineHeight: 14 }}>
                      {feedbacksNaoLidos > 99 ? '99+' : feedbacksNaoLidos}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>{card.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>
        ))}
        </View>

        {/* Divisor */}
        <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 8 }} />

        {/* Botão Exportar Acervo em PDF */}
        <TouchableOpacity
          onPress={abrirFiltroExportacao}
          disabled={exporting}
          style={{
            backgroundColor: '#EFF6FF',
            borderRadius: 14, padding: 16, marginBottom: 8,
            flexDirection: 'row', alignItems: 'center',
            borderWidth: 1, borderColor: '#BFDBFE',
            opacity: exporting ? 0.7 : 1,
          }}
          activeOpacity={0.75}
        >
          <View style={{
            width: 52, height: 52, borderRadius: 14,
            backgroundColor: '#DBEAFE', alignItems: 'center', justifyContent: 'center', marginRight: 14,
          }}>
            {exporting
              ? <ActivityIndicator size="small" color="#1D4ED8" />
              : <Ionicons name="document-text-outline" size={26} color="#1D4ED8" />}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#1D4ED8' }}>Exportar Acervo em PDF</Text>
            <Text style={{ fontSize: 13, color: '#3B82F6', marginTop: 2 }}>
              {exporting ? 'Gerando PDF...' : 'Filtrar por período e gerar PDF'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#3B82F6" />
        </TouchableOpacity>

        {/* Botão Sair */}
        <TouchableOpacity
          onPress={handleLogout}
          style={{
            backgroundColor: '#FEE2E2',
            borderRadius: 14, padding: 16, marginBottom: 8,
            flexDirection: 'row', alignItems: 'center',
            borderWidth: 1, borderColor: '#FECACA',
          }}
          activeOpacity={0.75}
        >
          <View style={{
            width: 52, height: 52, borderRadius: 14,
            backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center', marginRight: 14,
            borderWidth: 1, borderColor: '#FECACA',
          }}>
            <Ionicons name="log-out-outline" size={26} color="#DC2626" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#DC2626' }}>Sair da Conta</Text>
            <Text style={{ fontSize: 13, color: '#EF4444', marginTop: 2 }}>Voltar à tela de login</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#EF4444" />
        </TouchableOpacity>
        </View>{/* fim maxContentWidth */}
      </ScrollView>

      {/* ── Modal de Filtro de Data ── */}
      <Modal
        visible={showFiltroModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFiltroModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <View style={{
            flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center', alignItems: 'center', padding: 24,
          }}>
            <View style={{
              backgroundColor: colors.surface, borderRadius: 20, padding: 24,
              width: '100%', maxWidth: 420,
              shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, elevation: 10,
            }}>
              {/* Título do modal */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <View style={{
                  width: 40, height: 40, borderRadius: 12,
                  backgroundColor: '#DBEAFE', alignItems: 'center', justifyContent: 'center', marginRight: 12,
                }}>
                  <Ionicons name="calendar-outline" size={22} color="#1D4ED8" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 17, fontWeight: '800', color: colors.foreground }}>
                    Filtrar por Período
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.muted, marginTop: 1 }}>
                    Filtra pela data de cadastro do livro
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setShowFiltroModal(false)} style={{ padding: 4 }}>
                  <Ionicons name="close" size={22} color={colors.muted} />
                </TouchableOpacity>
              </View>

              <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 14 }} />

              {/* Dica */}
              <View style={{
                backgroundColor: '#EFF6FF', borderRadius: 10, padding: 10, marginBottom: 16,
                flexDirection: 'row', alignItems: 'flex-start', gap: 8,
              }}>
                <Ionicons name="information-circle-outline" size={16} color="#3B82F6" style={{ marginTop: 1 }} />
                <Text style={{ fontSize: 12, color: '#1D4ED8', flex: 1, lineHeight: 18 }}>
                  Deixe os campos em branco para exportar todo o acervo sem restrição de período.
                </Text>
              </View>

              {/* Campo Data Início */}
              <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground, marginBottom: 6 }}>
                Data Início
              </Text>
              <TextInput
                value={dataInicioTexto}
                onChangeText={t => {
                  setDataInicioTexto(mascaraData(t));
                  setErroDataInicio('');
                }}
                placeholder="DD/MM/AAAA  (opcional)"
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
                maxLength={10}
                returnKeyType="next"
                style={{
                  borderWidth: 1.5,
                  borderColor: erroDataInicio ? '#EF4444' : colors.border,
                  borderRadius: 10, padding: 12,
                  fontSize: 15, color: colors.foreground,
                  backgroundColor: colors.background,
                  marginBottom: erroDataInicio ? 4 : 14,
                }}
              />
              {erroDataInicio ? (
                <Text style={{ fontSize: 12, color: '#EF4444', marginBottom: 10 }}>{erroDataInicio}</Text>
              ) : null}

              {/* Campo Data Fim */}
              <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground, marginBottom: 6 }}>
                Data Fim
              </Text>
              <TextInput
                value={dataFimTexto}
                onChangeText={t => {
                  setDataFimTexto(mascaraData(t));
                  setErroDataFim('');
                }}
                placeholder="DD/MM/AAAA  (opcional)"
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
                maxLength={10}
                returnKeyType="done"
                onSubmitEditing={confirmarExportacao}
                style={{
                  borderWidth: 1.5,
                  borderColor: erroDataFim ? '#EF4444' : colors.border,
                  borderRadius: 10, padding: 12,
                  fontSize: 15, color: colors.foreground,
                  backgroundColor: colors.background,
                  marginBottom: erroDataFim ? 4 : 20,
                }}
              />
              {erroDataFim ? (
                <Text style={{ fontSize: 12, color: '#EF4444', marginBottom: 16 }}>{erroDataFim}</Text>
              ) : null}

              {/* Preview de quantos livros serão incluídos */}
              {(() => {
                const filtroPreview: ExportFiltro = {
                  dataInicio: dataInicioTexto.length === 10 ? parseDataBR(dataInicioTexto) ?? undefined : undefined,
                  dataFim: dataFimTexto.length === 10 ? parseDataBR(dataFimTexto) ?? undefined : undefined,
                };
                const count = filtrarLivrosPorPeriodo(books, filtroPreview).length;
                const temFiltro = filtroPreview.dataInicio || filtroPreview.dataFim;
                return (
                  <View style={{
                    backgroundColor: count === 0 ? '#FEF2F2' : '#F0FDF4',
                    borderRadius: 10, padding: 10, marginBottom: 20,
                    flexDirection: 'row', alignItems: 'center', gap: 8,
                  }}>
                    <Ionicons
                      name={count === 0 ? 'warning-outline' : 'checkmark-circle-outline'}
                      size={18}
                      color={count === 0 ? '#EF4444' : '#16A34A'}
                    />
                    <Text style={{ fontSize: 13, color: count === 0 ? '#DC2626' : '#15803D', fontWeight: '600' }}>
                      {temFiltro
                        ? `${count} livro${count !== 1 ? 's' : ''} encontrado${count !== 1 ? 's' : ''} no período`
                        : `${books.length} livros no total (sem filtro)`}
                    </Text>
                  </View>
                );
              })()}

              {/* Botões */}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  onPress={() => setShowFiltroModal(false)}
                  style={{
                    flex: 1, padding: 13, borderRadius: 10,
                    borderWidth: 1.5, borderColor: colors.border,
                    alignItems: 'center',
                  }}
                  activeOpacity={0.75}
                >
                  <Text style={{ fontSize: 15, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={confirmarExportacao}
                  style={{
                    flex: 2, padding: 13, borderRadius: 10,
                    backgroundColor: '#1D4ED8', alignItems: 'center',
                    flexDirection: 'row', justifyContent: 'center', gap: 6,
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="document-text-outline" size={18} color="white" />
                  <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>Gerar PDF</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
}
