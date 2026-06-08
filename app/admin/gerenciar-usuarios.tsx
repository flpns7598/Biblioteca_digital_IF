import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Modal, Alert } from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { defaultUsers, User } from '@/data/mockData';

type FilterType = 'todos' | 'aluno' | 'servidor' | 'administrador';

export default function GerenciarUsuariosScreen() {
  const colors = useColors();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('todos');
  const [users, setUsers] = useState<User[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const stored = await AsyncStorage.getItem('usuarios');
    setUsers(stored ? JSON.parse(stored) : defaultUsers);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const filtered = users.filter(u => {
    const matchSearch = !search ||
      u.nome.toLowerCase().includes(search.toLowerCase()) ||
      u.matricula.includes(search) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'todos' || u.tipo === filter;
    return matchSearch && matchFilter;
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const updated = users.filter(u => u.id !== deleteTarget.id);
    setUsers(updated);
    await AsyncStorage.setItem('usuarios', JSON.stringify(updated));
    setDeleteTarget(null);
    showToast('Usuário excluído com sucesso!');
  };

  const tipoConfig: Record<string, { icon: string; color: string; bg: string; label: string }> = {
    administrador: { icon: 'shield-outline', color: '#DC2626', bg: '#FEE2E2', label: 'Administrador' },
    servidor: { icon: 'briefcase-outline', color: '#1D4ED8', bg: '#DBEAFE', label: 'Servidor' },
    aluno: { icon: 'person-outline', color: '#15803D', bg: '#DCFCE7', label: 'Aluno' },
  };

  const filterOptions: { id: FilterType; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'aluno', label: 'Alunos' },
    { id: 'servidor', label: 'Servidores' },
    { id: 'administrador', label: 'Admins' },
  ];

  const renderUser = useCallback(({ item }: { item: User }) => {
    const cfg = tipoConfig[item.tipo] || tipoConfig.aluno;
    return (
      <View style={{
        backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginBottom: 10,
        flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border,
      }}>
        <View style={{
          width: 48, height: 48, borderRadius: 24,
          backgroundColor: cfg.bg, alignItems: 'center', justifyContent: 'center', marginRight: 12,
        }}>
          <Ionicons name={cfg.icon as any} size={24} color={cfg.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>{item.nome}</Text>
          <View style={{ backgroundColor: cfg.bg, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start', marginTop: 2 }}>
            <Text style={{ fontSize: 10, fontWeight: '700', color: cfg.color }}>{cfg.label}</Text>
          </View>
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>Mat.: {item.matricula}</Text>
          <Text style={{ fontSize: 12, color: colors.muted }}>{item.email}</Text>
          <Text style={{ fontSize: 11, color: colors.muted }}>Nasc.: {item.dataNascimento} · Cad.: {item.dataCadastro}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <TouchableOpacity
            onPress={() => router.push(`/admin/editar-usuario/${item.id}` as Href)}
            style={{ backgroundColor: '#DBEAFE', borderRadius: 8, padding: 8 }}>
            <Ionicons name="pencil-outline" size={16} color="#1D4ED8" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDeleteTarget(item)}
            style={{ backgroundColor: '#FEE2E2', borderRadius: 8, padding: 8 }}>
            <Ionicons name="trash-outline" size={16} color="#DC2626" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }, [colors]);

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
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Gerenciar Usuários</Text>
        <View style={{
          flexDirection: 'row', alignItems: 'center', backgroundColor: 'white',
          borderRadius: 8, paddingHorizontal: 10, marginTop: 10, height: 40,
        }}>
          <Ionicons name="search-outline" size={16} color="#687076" style={{ marginRight: 6 }} />
          <TextInput
            style={{ flex: 1, fontSize: 14, color: '#212121' }}
            placeholder="Buscar por nome, matrícula ou email..."
            placeholderTextColor="#9BA1A6"
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderUser}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListHeaderComponent={
          <View>
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
              {filterOptions.map(opt => (
                <TouchableOpacity key={opt.id} onPress={() => setFilter(opt.id)}
                  style={{
                    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
                    backgroundColor: filter === opt.id ? '#009639' : colors.surface,
                    borderWidth: 1, borderColor: filter === opt.id ? '#009639' : colors.border,
                  }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: filter === opt.id ? 'white' : colors.foreground }}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 12 }}>
              {filtered.length} usuário{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: 48 }}>
            <Ionicons name="people-outline" size={48} color={colors.muted} />
            <Text style={{ fontSize: 16, color: colors.muted, marginTop: 12 }}>Nenhum usuário encontrado</Text>
          </View>
        }
      />

      <Modal visible={!!deleteTarget} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground, marginBottom: 8 }}>
              Confirmar Exclusão
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, marginBottom: 20 }}>
              Tem certeza que deseja excluir o usuário "{deleteTarget?.nome}"? Esta ação não pode ser desfeita.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={() => setDeleteTarget(null)}
                style={{ flex: 1, height: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDelete}
                style={{ flex: 1, height: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EF4444' }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>Confirmar Exclusão</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
