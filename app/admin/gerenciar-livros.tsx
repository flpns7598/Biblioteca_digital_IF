import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Image, Modal, Alert } from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { books as initialBooks, categories, Book } from '@/data/mockData';

export default function GerenciarLivrosScreen() {
  const colors = useColors();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [extraBooks, setExtraBooks] = useState<Book[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    loadExtra();
  }, []);

  const loadExtra = async () => {
    const stored = await AsyncStorage.getItem('livros_extra');
    if (stored) setExtraBooks(JSON.parse(stored));
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const allBooks = [...initialBooks, ...extraBooks];

  const filtered = allBooks.filter(b => {
    const matchSearch = !search ||
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase());
    const matchCat = !selectedCategory || b.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const updated = extraBooks.filter(b => b.id !== deleteTarget.id);
    setExtraBooks(updated);
    await AsyncStorage.setItem('livros_extra', JSON.stringify(updated));
    setDeleteTarget(null);
    showToast('Livro excluído com sucesso!');
  };

  const renderBook = useCallback(({ item }: { item: Book }) => {
    const isCustom = item.id.startsWith('custom-');
    return (
      <View style={{
        backgroundColor: colors.surface, borderRadius: 12, padding: 12, marginBottom: 10,
        flexDirection: 'row', borderWidth: 1, borderColor: colors.border,
      }}>
        <Image
          source={{ uri: item.cover }}
          style={{ width: 60, height: 82, borderRadius: 6, marginRight: 12 }}
          resizeMode="cover"
          defaultSource={{ uri: 'https://via.placeholder.com/60x82/009639/FFFFFF?text=L' }}
        />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }} numberOfLines={2}>{item.title}</Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{item.author}</Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
            <View style={{
              backgroundColor: item.type === 'PDF' ? '#DBEAFE' : '#DCFCE7',
              borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2,
            }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: item.type === 'PDF' ? '#1D4ED8' : '#15803D' }}>{item.type}</Text>
            </View>
            <Text style={{ fontSize: 11, color: colors.muted }}>ISBN: {item.isbn}</Text>
          </View>
          <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>{item.year}</Text>
          {item.location && <Text style={{ fontSize: 11, color: colors.muted }}>{item.location}</Text>}
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4 }} numberOfLines={2}>{item.summary}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <TouchableOpacity
              onPress={() => router.push(`/admin/editar-livro/${item.id}` as Href)}
              style={{
                flex: 1, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
                backgroundColor: '#DBEAFE', borderWidth: 1, borderColor: '#BFDBFE',
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: '#1D4ED8' }}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => isCustom ? setDeleteTarget(item) : Alert.alert('Aviso', 'Livros padrão não podem ser excluídos nesta versão.')}
              style={{
                flex: 1, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
                backgroundColor: '#FEE2E2', borderWidth: 1, borderColor: '#FECACA',
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: '#DC2626' }}>Excluir</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }, [colors, extraBooks]);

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

      {/* Header */}
      <View style={{ backgroundColor: '#009639', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
        <TouchableOpacity
          onPress={() => router.push('/admin' as Href)}
          style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}
        >
          <Ionicons name="arrow-back" size={20} color="white" />
          <Text style={{ color: 'white', fontSize: 14, marginLeft: 6 }}>Painel Administrativo</Text>
        </TouchableOpacity>
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Gerenciar Livros</Text>

        {/* Busca */}
        <View style={{
          flexDirection: 'row', alignItems: 'center', backgroundColor: 'white',
          borderRadius: 8, paddingHorizontal: 10, marginTop: 10, height: 40,
        }}>
          <Ionicons name="search-outline" size={16} color="#687076" style={{ marginRight: 6 }} />
          <TextInput
            style={{ flex: 1, fontSize: 14, color: '#212121' }}
            placeholder="Buscar por título ou autor..."
            placeholderTextColor="#9BA1A6"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={16} color="#9BA1A6" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderBook}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListHeaderComponent={
          <View>
            {/* Filtros de categoria */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              <TouchableOpacity
                onPress={() => setSelectedCategory('')}
                style={{
                  paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
                  backgroundColor: !selectedCategory ? '#009639' : colors.surface,
                  borderWidth: 1, borderColor: !selectedCategory ? '#009639' : colors.border,
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: '600', color: !selectedCategory ? 'white' : colors.foreground }}>
                  Todos
                </Text>
              </TouchableOpacity>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setSelectedCategory(selectedCategory === cat.id ? '' : cat.id)}
                  style={{
                    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
                    backgroundColor: selectedCategory === cat.id ? '#009639' : colors.surface,
                    borderWidth: 1, borderColor: selectedCategory === cat.id ? '#009639' : colors.border,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '600', color: selectedCategory === cat.id ? 'white' : colors.foreground }}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 12 }}>
              {filtered.length} livro{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: 48 }}>
            <Ionicons name="search-outline" size={48} color={colors.muted} />
            <Text style={{ fontSize: 16, color: colors.muted, marginTop: 12 }}>Nenhum livro encontrado</Text>
          </View>
        }
      />

      {/* Modal de confirmação de exclusão */}
      <Modal visible={!!deleteTarget} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground, marginBottom: 8 }}>
              Confirmar Exclusão
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, marginBottom: 20 }}>
              Tem certeza que deseja excluir "{deleteTarget?.title}"? Esta ação não pode ser desfeita.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                onPress={() => setDeleteTarget(null)}
                style={{
                  flex: 1, height: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
                  borderWidth: 1.5, borderColor: colors.border,
                }}
              >
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDelete}
                style={{
                  flex: 1, height: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: '#EF4444',
                }}
              >
                <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>Confirmar Exclusão</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
