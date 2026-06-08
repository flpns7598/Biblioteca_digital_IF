import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, FlatList,
  StyleSheet, ActivityIndicator, Alert, TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import {
  getFeedbacks, marcarComoLido, deletarFeedback,
  CATEGORIAS, type Feedback,
} from '@/services/FeedbackService';

const FILTROS = [
  { label: 'Todos', value: 'todos' },
  { label: 'Não lidos', value: 'nao_lidos' },
  { label: 'Lidos', value: 'lidos' },
];

export default function FeedbacksAdminScreen() {
  const colors = useColors();
  const router = useRouter();

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState<'todos' | 'nao_lidos' | 'lidos'>('todos');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('todos');
  const [busca, setBusca] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      const todos = await getFeedbacks();
      setFeedbacks(todos);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const handleMarcarLido = async (id: string) => {
    await marcarComoLido(id);
    setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, lido: true } : f));
  };

  const handleExcluir = (id: string) => {
    Alert.alert(
      'Excluir Feedback',
      'Deseja excluir permanentemente este feedback?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir', style: 'destructive',
          onPress: async () => {
            await deletarFeedback(id);
            setFeedbacks(prev => prev.filter(f => f.id !== id));
          },
        },
      ],
    );
  };

  const feedbacksFiltrados = feedbacks.filter(f => {
    if (filtroStatus === 'nao_lidos' && f.lido) return false;
    if (filtroStatus === 'lidos' && !f.lido) return false;
    if (filtroCategoria !== 'todos' && f.categoria !== filtroCategoria) return false;
    if (busca.trim()) {
      const q = busca.toLowerCase();
      return (
        f.mensagem.toLowerCase().includes(q) ||
        f.usuarioNome.toLowerCase().includes(q) ||
        f.usuarioMatricula.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const naoLidos = feedbacks.filter(f => !f.lido).length;

  const getCatInfo = (value: string) =>
    CATEGORIAS.find(c => c.value === value) ?? { label: value, color: '#6B7280', icon: 'chatbubble-outline' };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getDataFeedback = (f: Feedback) => (f as any).criadoEm ?? (f as any).dataEnvio ?? '';

  const renderItem = ({ item }: { item: Feedback }) => {
    const cat = getCatInfo(item.categoria);
    const isExpanded = expandedId === item.id;

    return (
      <TouchableOpacity
        onPress={() => {
          setExpandedId(isExpanded ? null : item.id);
          if (!item.lido) handleMarcarLido(item.id);
        }}
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: item.lido ? colors.border : cat.color + '60',
            borderLeftWidth: item.lido ? 1 : 4,
          },
        ]}
        activeOpacity={0.85}
      >
        {/* Cabeçalho do card */}
        <View style={styles.cardHeader}>
          <View style={[styles.catBadge, { backgroundColor: cat.color + '20' }]}>
            <Ionicons name={cat.icon as any} size={13} color={cat.color} style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 11, fontWeight: '700', color: cat.color }}>{cat.label}</Text>
          </View>
          {!item.lido && (
            <View style={[styles.unreadDot, { backgroundColor: cat.color }]} />
          )}
          <Text style={{ fontSize: 11, color: colors.muted, marginLeft: 'auto' }}>
            {formatDate(getDataFeedback(item))}
          </Text>
        </View>

        {/* Usuário */}
        <View style={styles.userRow}>
          <Ionicons name="person-circle-outline" size={16} color={colors.muted} style={{ marginRight: 5 }} />
          <Text style={{ fontSize: 13, color: colors.foreground, fontWeight: '600' }}>{item.usuarioNome}</Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginLeft: 6 }}>({item.usuarioMatricula})</Text>
        </View>

        {/* Mensagem */}
        <Text
          style={{ fontSize: 14, color: colors.foreground, lineHeight: 20, marginTop: 6 }}
          numberOfLines={isExpanded ? undefined : 2}
        >
          {item.mensagem}
        </Text>

        {/* Expandir/Recolher */}
        {item.mensagem.length > 80 && (
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4 }}>
            {isExpanded ? 'Ver menos ▲' : 'Ver mais ▼'}
          </Text>
        )}

        {/* Ações */}
        {isExpanded && (
          <View style={styles.actions}>
            {!item.lido && (
              <TouchableOpacity
                onPress={() => handleMarcarLido(item.id)}
                style={[styles.actionBtn, { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' }]}
                activeOpacity={0.75}
              >
                <Ionicons name="checkmark-circle-outline" size={15} color="#15803D" style={{ marginRight: 5 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#15803D' }}>Marcar como lido</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => handleExcluir(item.id)}
              style={[styles.actionBtn, { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }]}
              activeOpacity={0.75}
            >
              <Ionicons name="trash-outline" size={15} color="#DC2626" style={{ marginRight: 5 }} />
              <Text style={{ fontSize: 13, fontWeight: '600', color: '#DC2626' }}>Excluir</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: '#009639', paddingTop: 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.75}>
          <Ionicons name="arrow-back" size={22} color="white" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Feedbacks dos Usuários</Text>
          {naoLidos > 0 && (
            <Text style={styles.headerSub}>{naoLidos} não lido{naoLidos > 1 ? 's' : ''}</Text>
          )}
        </View>
        <TouchableOpacity onPress={carregar} style={styles.refreshBtn} activeOpacity={0.75}>
          <Ionicons name="refresh-outline" size={22} color="white" />
        </TouchableOpacity>
      </View>

      {/* Busca */}
      <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="search-outline" size={18} color={colors.muted} style={{ marginRight: 8 }} />
        <TextInput
          style={{ flex: 1, fontSize: 14, color: colors.foreground }}
          placeholder="Buscar por mensagem ou usuário..."
          placeholderTextColor={colors.muted}
          value={busca}
          onChangeText={setBusca}
          returnKeyType="search"
        />
        {busca.length > 0 && (
          <TouchableOpacity onPress={() => setBusca('')} activeOpacity={0.7}>
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filtros de status */}
      <View style={styles.filterRow}>
        {FILTROS.map(f => (
          <TouchableOpacity
            key={f.value}
            onPress={() => setFiltroStatus(f.value as any)}
            style={[
              styles.filterChip,
              {
                backgroundColor: filtroStatus === f.value ? '#009639' : colors.surface,
                borderColor: filtroStatus === f.value ? '#009639' : colors.border,
              },
            ]}
            activeOpacity={0.75}
          >
            <Text style={{
              fontSize: 13, fontWeight: '600',
              color: filtroStatus === f.value ? 'white' : colors.muted,
            }}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Filtros de categoria */}
      <View style={[styles.filterRow, { paddingTop: 0, paddingBottom: 8 }]}>
        <TouchableOpacity
          onPress={() => setFiltroCategoria('todos')}
          style={[
            styles.filterChip,
            {
              backgroundColor: filtroCategoria === 'todos' ? '#6B7280' : colors.surface,
              borderColor: filtroCategoria === 'todos' ? '#6B7280' : colors.border,
            },
          ]}
          activeOpacity={0.75}
        >
          <Text style={{ fontSize: 12, fontWeight: '600', color: filtroCategoria === 'todos' ? 'white' : colors.muted }}>
            Todas
          </Text>
        </TouchableOpacity>
        {CATEGORIAS.map(cat => (
          <TouchableOpacity
            key={cat.value}
            onPress={() => setFiltroCategoria(cat.value)}
            style={[
              styles.filterChip,
              {
                backgroundColor: filtroCategoria === cat.value ? cat.color : colors.surface,
                borderColor: filtroCategoria === cat.value ? cat.color : colors.border,
              },
            ]}
            activeOpacity={0.75}
          >
            <Ionicons
              name={cat.icon as any}
              size={12}
              color={filtroCategoria === cat.value ? 'white' : colors.muted}
              style={{ marginRight: 4 }}
            />
            <Text style={{ fontSize: 12, fontWeight: '600', color: filtroCategoria === cat.value ? 'white' : colors.muted }}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lista */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#009639" />
          <Text style={{ color: colors.muted, marginTop: 12 }}>Carregando feedbacks...</Text>
        </View>
      ) : feedbacksFiltrados.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="chatbubbles-outline" size={56} color={colors.muted} />
          <Text style={{ fontSize: 16, fontWeight: '600', color: colors.foreground, marginTop: 16 }}>
            Nenhum feedback encontrado
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted, marginTop: 6, textAlign: 'center' }}>
            {busca ? 'Tente outros termos de busca.' : 'Os feedbacks dos usuários aparecerão aqui.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={feedbacksFiltrados}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 4 }}>
              {feedbacksFiltrados.length} feedback{feedbacksFiltrados.length !== 1 ? 's' : ''} encontrado{feedbacksFiltrados.length !== 1 ? 's' : ''}
            </Text>
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingBottom: 16, gap: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  refreshBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: 'white' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginTop: 12, marginBottom: 4,
    borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 44,
  },
  filterRow: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 16, paddingTop: 8, gap: 8,
  },
  filterChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1.5,
  },
  card: {
    borderRadius: 14, padding: 14, borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8,
  },
  catBadge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10,
  },
  unreadDot: {
    width: 8, height: 8, borderRadius: 4,
  },
  userRow: {
    flexDirection: 'row', alignItems: 'center',
  },
  actions: {
    flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap',
  },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 10, borderWidth: 1,
  },
  center: {
    flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32,
  },
});
