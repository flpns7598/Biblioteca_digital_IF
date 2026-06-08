import React, { useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image } from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useLibrary } from '@/context/LibraryContext';
import { books, categories } from '@/data/mockData';

export default function SuggestionsScreen() {
  const colors = useColors();
  const { favorites, reservations } = useLibrary();

  const suggestions = useMemo(() => {
    const interactedIds = new Set([
      ...favorites,
      ...reservations.map(r => r.bookId),
    ]);
    const interactedBooks = books.filter(b => interactedIds.has(b.id));
    const interestCategories = new Set(interactedBooks.map(b => b.category));

    return books
      .filter(b => interestCategories.has(b.category) && !interactedIds.has(b.id))
      .sort((a, b) => b.dataCadastro.localeCompare(a.dataCadastro))
      .slice(0, 10);
  }, [favorites, reservations]);

  const interactedCount = new Set([...favorites, ...reservations.map(r => r.bookId)]).size;
  const hasInteractions = interactedCount > 0;
  const allKnown = hasInteractions && suggestions.length === 0;

  if (!hasInteractions) {
    return (
      <ScreenContainer containerClassName="bg-background">
        <View style={{ backgroundColor: '#009639', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
          <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Sugestões de Leitura</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 }}>Baseado nos seus interesses</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
          <Ionicons name="heart-outline" size={56} color={colors.muted} />
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground, marginTop: 16, textAlign: 'center' }}>
            Explore o acervo!
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted, marginTop: 8, textAlign: 'center', lineHeight: 20 }}>
            Favorite ou reserve livros para receber sugestões personalizadas baseadas nos seus interesses.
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

  if (allKnown) {
    return (
      <ScreenContainer containerClassName="bg-background">
        <View style={{ backgroundColor: '#009639', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
          <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Sugestões de Leitura</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 }}>Baseado nos seus interesses</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
          <Ionicons name="checkmark-circle-outline" size={56} color="#009639" />
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground, marginTop: 16, textAlign: 'center' }}>
            Você já conhece todos!
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted, marginTop: 8, textAlign: 'center' }}>
            Você já conhece todos os livros das categorias que você demonstrou interesse. Continue explorando!
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={{ backgroundColor: '#009639', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="bulb-outline" size={22} color="white" style={{ marginRight: 8 }} />
          <View>
            <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Sugestões de Leitura</Text>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>Baseado nos seus interesses</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={suggestions}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListHeaderComponent={
          <View style={{
            backgroundColor: '#DBEAFE', borderRadius: 12, padding: 14, marginBottom: 16,
            flexDirection: 'row', alignItems: 'flex-start',
            borderWidth: 1, borderColor: '#BFDBFE',
          }}>
            <Ionicons name="information-circle-outline" size={20} color="#1D4ED8" style={{ marginRight: 8, marginTop: 1 }} />
            <Text style={{ fontSize: 13, color: '#1D4ED8', flex: 1, lineHeight: 18 }}>
              Com base nos {interactedCount} livros que você favoritou ou reservou, encontramos {suggestions.length} sugestão{suggestions.length !== 1 ? 'ões' : ''} para você.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const cat = categories.find(c => c.id === item.category);
          return (
            <TouchableOpacity
              onPress={() => router.push(`/book/${item.id}` as Href)}
              style={{
                backgroundColor: colors.surface, borderRadius: 12, padding: 12, marginBottom: 12,
                flexDirection: 'row', borderWidth: 1, borderColor: colors.border,
              }}
              activeOpacity={0.75}
            >
              <Image
                source={{ uri: item.cover }}
                style={{ width: 72, height: 100, borderRadius: 8, marginRight: 12 }}
                resizeMode="cover"
                defaultSource={{ uri: 'https://via.placeholder.com/72x100/009639/FFFFFF?text=L' }}
              />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, marginBottom: 2 }} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 6 }}>{item.author}</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 6 }}>
                  <View style={{
                    backgroundColor: item.type === 'PDF' ? '#DBEAFE' : '#DCFCE7',
                    borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2,
                  }}>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: item.type === 'PDF' ? '#1D4ED8' : '#15803D' }}>
                      {item.type}
                    </Text>
                  </View>
                  <View style={{ backgroundColor: '#F3F4F6', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 10, fontWeight: '600', color: colors.muted }}>{cat?.name}</Text>
                  </View>
                </View>
                {item.location && (
                  <Text style={{ fontSize: 11, color: colors.muted, marginBottom: 4 }}>{item.location}</Text>
                )}
                <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 16 }} numberOfLines={2}>
                  {item.summary}
                </Text>
                <View style={{
                  backgroundColor: '#FEF9C3', borderRadius: 6, padding: 6, marginTop: 8,
                  flexDirection: 'row', alignItems: 'center',
                }}>
                  <Text style={{ fontSize: 11, marginRight: 4 }}>💡</Text>
                  <Text style={{ fontSize: 11, color: '#854D0E', flex: 1 }}>
                    Sugestão: Você demonstrou interesse em {cat?.name}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </ScreenContainer>
  );
}
