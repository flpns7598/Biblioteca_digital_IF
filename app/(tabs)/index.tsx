import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  ScrollView, Image, Platform,
} from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useAuth } from '@/context/AuthContext';
import { useResponsive } from '@/hooks/use-responsive';
import { books, categories, Book } from '@/data/mockData';

const CATEGORY_COLORS: Record<string, string> = {
  ti: '#3B82F6',
  admin: '#F59E0B',
  alimentos: '#22C55E',
  matematica: '#8B5CF6',
  quimica: '#EF4444',
};

const CATEGORY_ICONS: Record<string, string> = {
  ti: 'desktop-outline',
  admin: 'briefcase-outline',
  alimentos: 'restaurant-outline',
  matematica: 'calculator-outline',
  quimica: 'flask-outline',
};

function CategoryImage({ catId, isSelected }: { catId: string; isSelected: boolean }) {
  const imgStyle = { width: 36, height: 36, borderRadius: 8, opacity: isSelected ? 0.9 : 1 };
  if (catId === 'quimica') return <Image source={require('@/assets/images/categoria-quimica.jpg')} style={imgStyle} resizeMode="cover" />;
  if (catId === 'ti') return <Image source={require('@/assets/images/categoria-ti.jpg')} style={imgStyle} resizeMode="cover" />;
  if (catId === 'alimentos') return <Image source={require('@/assets/images/categoria-alimentos.jpg')} style={imgStyle} resizeMode="cover" />;
  if (catId === 'matematica') return <Image source={require('@/assets/images/categoria-matematica.png')} style={imgStyle} resizeMode="cover" />;
  if (catId === 'admin') return <Image source={require('@/assets/images/categoria-admin.jpg')} style={imgStyle} resizeMode="cover" />;
  return null;
}

export default function DashboardScreen() {
  const colors = useColors();
  const { user } = useAuth();
  const { isWide, isDesktop, columns, sidePadding, maxContentWidth } = useResponsive();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredBooks = books.filter(book => {
    const matchSearch = !search ||
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !selectedCategory || book.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  const handleCategoryPress = (catId: string) => {
    setSelectedCategory(prev => prev === catId ? null : catId);
  };

  // Card de livro — responsivo: horizontal no mobile, vertical na web
  const renderBook = useCallback(({ item }: { item: Book }) => {
    if (isWide) {
      // Card vertical para web/tablet
      return (
        <TouchableOpacity
          onPress={() => router.push(`/book/${item.id}` as Href)}
          style={{
            backgroundColor: colors.surface,
            borderRadius: 12,
            marginBottom: 16,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.border,
            flex: 1,
            minWidth: 200,
          }}
          activeOpacity={0.75}
        >
          <Image
            source={{ uri: item.cover }}
            style={{ width: '100%' as any, height: 180 }}
            resizeMode="cover"
          />
          <View style={{ padding: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
              <View style={{
                backgroundColor: item.type === 'PDF' ? '#DBEAFE' : '#DCFCE7',
                borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2,
              }}>
                <Text style={{ fontSize: 10, fontWeight: '700', color: item.type === 'PDF' ? '#1D4ED8' : '#15803D' }}>
                  {item.type}
                </Text>
              </View>

            </View>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, marginBottom: 4 }} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>{item.author}</Text>
            {(item as any).editora && (
              <Text style={{ fontSize: 11, color: colors.muted, marginBottom: 4 }}>Ed. {(item as any).editora}</Text>
            )}
            <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 16 }} numberOfLines={2}>
              {item.summary}
            </Text>
          </View>
        </TouchableOpacity>
      );
    }

    // Card horizontal para mobile
    return (
      <TouchableOpacity
        onPress={() => router.push(`/book/${item.id}` as Href)}
        style={{
          backgroundColor: colors.surface,
          borderRadius: 12,
          marginBottom: 12,
          flexDirection: 'row',
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
        }}
        activeOpacity={0.75}
      >
        <Image
          source={{ uri: item.cover }}
          style={{ width: 80, height: 110 }}
          resizeMode="cover"
        />
        <View style={{ flex: 1, padding: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
            <View style={{
              backgroundColor: item.type === 'PDF' ? '#DBEAFE' : '#DCFCE7',
              borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, marginRight: 6,
            }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: item.type === 'PDF' ? '#1D4ED8' : '#15803D' }}>
                {item.type}
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, marginBottom: 2 }} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>{item.author}</Text>
          {item.location && (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Ionicons name="location-outline" size={11} color={colors.muted} />
              <Text style={{ fontSize: 11, color: colors.muted, marginLeft: 2 }}>{item.location}</Text>
            </View>
          )}
          <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 16 }} numberOfLines={2}>
            {item.summary}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }, [colors, isWide]);

  const numColumns = isWide ? columns : 1;

  const headerComponent = (
    <View>
      {/* Categorias */}
      <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground, marginBottom: 12 }}>
        Categorias
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
        {categories.map(cat => {
          const isSelected = selectedCategory === cat.id;
          const catColor = CATEGORY_COLORS[cat.id] || '#009639';
          const hasCustomImg = ['quimica', 'ti', 'alimentos', 'matematica', 'admin'].includes(cat.id);
          return (
            <TouchableOpacity
              key={cat.id}
              onPress={() => handleCategoryPress(cat.id)}
              style={{
                alignItems: 'center', marginRight: 16,
                backgroundColor: isSelected ? '#009639' : colors.surface,
                borderRadius: 12, padding: 12, width: 80,
                borderWidth: 1.5,
                borderColor: isSelected ? '#009639' : colors.border,
              }}
              activeOpacity={0.75}
            >
              {hasCustomImg ? (
                <CategoryImage catId={cat.id} isSelected={isSelected} />
              ) : (
                <Ionicons
                  name={(CATEGORY_ICONS[cat.id] || 'book-outline') as any}
                  size={28}
                  color={isSelected ? 'white' : catColor}
                />
              )}
              <Text style={{
                fontSize: 11, fontWeight: '600', marginTop: 6, textAlign: 'center',
                color: isSelected ? 'white' : colors.foreground,
              }}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Título da lista */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>
          {selectedCategory
            ? categories.find(c => c.id === selectedCategory)?.name
            : 'Todos os Livros'}
        </Text>
        <Text style={{ fontSize: 13, color: colors.muted }}>
          {filteredBooks.length} livro{filteredBooks.length !== 1 ? 's' : ''}
        </Text>
      </View>
    </View>
  );

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header — ocultar na web larga (sidebar já tem o logo) */}
      {(!isWide || Platform.OS !== 'web') && (
        <View style={{
          backgroundColor: '#009639', paddingHorizontal: sidePadding, paddingTop: 8, paddingBottom: 16,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <View style={{
                width: 40, height: 40, borderRadius: 20,
                backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 10,
              }}>
                <Ionicons name="library" size={22} color="white" />
              </View>
              <View>
                <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '500' }}>
                  Paraíso do Tocantins
                </Text>
                <Text style={{ color: 'white', fontSize: 16, fontWeight: '700' }}>
                  Biblioteca Digital
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <TouchableOpacity onPress={() => router.push('/(tabs)/my-reservations' as Href)} style={{ padding: 8 }}>
                <Ionicons name="bookmark-outline" size={22} color="white" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/(tabs)/notifications' as Href)} style={{ padding: 8 }}>
                <Ionicons name="notifications-outline" size={22} color="white" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/(tabs)/settings' as Href)} style={{ padding: 8 }}>
                <Ionicons name="settings-outline" size={22} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Busca */}
          <View style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: 'white', borderRadius: 10, paddingHorizontal: 12,
            marginTop: 12, height: 44,
          }}>
            <Ionicons name="search-outline" size={18} color="#687076" style={{ marginRight: 8 }} />
            <TextInput
              style={{ flex: 1, fontSize: 15, color: '#212121' }}
              placeholder="Pesquisar por título ou autor..."
              placeholderTextColor="#9BA1A6"
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={18} color="#9BA1A6" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Barra de busca para web larga (sem header verde) */}
      {isWide && Platform.OS === 'web' && (
        <View style={{
          paddingHorizontal: sidePadding, paddingVertical: 16,
          borderBottomWidth: 1, borderBottomColor: colors.border,
          backgroundColor: colors.background,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.foreground }}>
              Acervo Digital
            </Text>
            <Text style={{ fontSize: 13, color: colors.muted }}>
              Olá, {user?.nome ?? user?.matricula} 👋
            </Text>
          </View>
          <View style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: colors.surface, borderRadius: 10, paddingHorizontal: 12,
            height: 44, borderWidth: 1, borderColor: colors.border,
          }}>
            <Ionicons name="search-outline" size={18} color={colors.muted} style={{ marginRight: 8 }} />
            <TextInput
              style={{ flex: 1, fontSize: 15, color: colors.foreground as string }}
              placeholder="Pesquisar por título ou autor..."
              placeholderTextColor={colors.muted as string}
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={18} color={colors.muted} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Lista de livros */}
      <View style={{ flex: 1, maxWidth: maxContentWidth, alignSelf: 'center', width: '100%' as any }}>
        <FlatList
          key={`cols-${numColumns}`}
          data={filteredBooks}
          keyExtractor={item => item.id}
          renderItem={renderBook}
          numColumns={numColumns}
          columnWrapperStyle={numColumns > 1 ? { gap: 16 } : undefined}
          contentContainerStyle={{ padding: sidePadding, paddingBottom: 32 }}
          ListHeaderComponent={headerComponent}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingVertical: 48 }}>
              <Ionicons name="search-outline" size={48} color={colors.muted} />
              <Text style={{ fontSize: 16, color: colors.muted, marginTop: 12, textAlign: 'center' }}>
                Nenhum livro encontrado
              </Text>
              <Text style={{ fontSize: 13, color: colors.muted, marginTop: 4, textAlign: 'center' }}>
                Tente outro termo ou categoria
              </Text>
            </View>
          }
        />
      </View>
    </ScreenContainer>
  );
}
