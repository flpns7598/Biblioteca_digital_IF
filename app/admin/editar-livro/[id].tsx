import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert, Image, ActivityIndicator, StyleSheet,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { categories, books as initialBooks, Book } from '@/data/mockData';

export default function EditarLivroScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();

  const [form, setForm] = useState({
    title: '', author: '', editora: '', year: '', isbn: '', category: '',
    type: 'FÍSICO' as 'PDF' | 'FÍSICO', estante: '', prateleira: '',
    pdfUrl: '', cover: '', summary: '',
  });
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => { loadBook(); }, [id]);

  const loadBook = async () => {
    let book: Book | undefined = initialBooks.find(b => b.id === id);
    if (!book) {
      const stored = await AsyncStorage.getItem('livros_extra');
      const extras: Book[] = stored ? JSON.parse(stored) : [];
      book = extras.find(b => b.id === id);
    }
    if (book) {
      const parts = book.location?.split(', ') || [];
      setForm({
        title: book.title,
        author: book.author,
        editora: book.editora || '',
        year: String(book.year),
        isbn: book.isbn,
        category: book.category,
        type: book.type,
        estante: parts[0]?.replace('Estante ', '') || '',
        prateleira: parts[1]?.replace('Prateleira ', '') || '',
        pdfUrl: book.pdfUrl || '',
        cover: book.cover || '',
        summary: book.summary,
      });
      if (book.cover) setCoverPreview(book.cover);
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // ─── Handlers de foto da capa ─────────────────────────────────────────────

  const handlePickCoverFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão Necessária', 'Precisamos de acesso à sua galeria para alterar a capa.', [{ text: 'OK' }]);
        return;
      }
      setCoverLoading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setCoverPreview(result.assets[0].uri);
        setForm(f => ({ ...f, cover: result.assets[0].uri }));
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível acessar a galeria.');
    } finally {
      setCoverLoading(false);
    }
  };

  const handleTakeCoverPhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão Necessária', 'Precisamos de acesso à câmera para fotografar a capa.', [{ text: 'OK' }]);
        return;
      }
      setCoverLoading(true);
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setCoverPreview(result.assets[0].uri);
        setForm(f => ({ ...f, cover: result.assets[0].uri }));
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível acessar a câmera.');
    } finally {
      setCoverLoading(false);
    }
  };

  const handleRemoveCover = () => {
    setCoverPreview(null);
    setForm(f => ({ ...f, cover: '' }));
  };

  // ─── Salvar ───────────────────────────────────────────────────────────────

  const handleSave = async () => {
    if (!form.title || !form.author || !form.year || !form.isbn || !form.category || !form.summary) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios (*).');
      return;
    }
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem('livros_extra');
      const extras: Book[] = stored ? JSON.parse(stored) : [];
      const updated = extras.map(b => {
        if (b.id !== id) return b;
        return {
          ...b,
          title: form.title,
          author: form.author,
          editora: form.editora || undefined,
          year: parseInt(form.year),
          isbn: form.isbn,
          category: form.category,
          type: form.type,
          cover: form.cover || b.cover,
          summary: form.summary,
          location: form.type === 'FÍSICO' ? `Estante ${form.estante}, Prateleira ${form.prateleira}` : undefined,
          pdfUrl: form.type === 'PDF' ? form.pdfUrl : undefined,
        };
      });
      await AsyncStorage.setItem('livros_extra', JSON.stringify(updated));
      showToast('Livro atualizado com sucesso!');
      setTimeout(() => router.push('/admin/gerenciar-livros' as Href), 1500);
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar o livro.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: 8,
    height: 44, paddingHorizontal: 12, color: colors.foreground,
    backgroundColor: colors.background, fontSize: 14,
  };
  const labelStyle = { fontSize: 13, fontWeight: '600' as const, color: colors.foreground, marginBottom: 4 };

  return (
    <ScreenContainer containerClassName="bg-background">
      {toastMsg ? (
        <View style={styles.toast}>
          <Ionicons name="checkmark-circle" size={18} color="white" style={{ marginRight: 8 }} />
          <Text style={{ color: 'white', fontSize: 14, flex: 1 }}>{toastMsg}</Text>
        </View>
      ) : null}

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.push('/admin/gerenciar-livros' as Href)}
          style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}
        >
          <Ionicons name="arrow-back" size={20} color="white" />
          <Text style={{ color: 'white', fontSize: 14, marginLeft: 6 }}>Gerenciar Livros</Text>
        </TouchableOpacity>
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Editar Livro</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>

            {/* ── Foto da Capa ─────────────────────────────────────────── */}
            <Text style={labelStyle}>Foto da Capa</Text>
            <View style={styles.coverSection}>
              <View style={styles.coverPreviewBox}>
                {coverLoading ? (
                  <View style={[styles.coverPlaceholder, { backgroundColor: colors.border }]}>
                    <ActivityIndicator size="small" color="#009639" />
                  </View>
                ) : coverPreview ? (
                  <Image source={{ uri: coverPreview }} style={styles.coverImage} resizeMode="cover" />
                ) : (
                  <View style={[styles.coverPlaceholder, { backgroundColor: colors.border }]}>
                    <Ionicons name="book-outline" size={32} color={colors.muted} />
                    <Text style={{ fontSize: 11, color: colors.muted, marginTop: 6, textAlign: 'center' }}>
                      Sem foto
                    </Text>
                  </View>
                )}
                {coverPreview && (
                  <TouchableOpacity style={styles.removeCoverBtn} onPress={handleRemoveCover}>
                    <Ionicons name="close-circle" size={22} color="#DC2626" />
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.coverActions}>
                <TouchableOpacity
                  style={[styles.coverActionBtn, { backgroundColor: '#DBEAFE', borderColor: '#BFDBFE' }]}
                  onPress={handlePickCoverFromGallery}
                  activeOpacity={0.75}
                >
                  <Ionicons name="images-outline" size={18} color="#1D4ED8" />
                  <Text style={[styles.coverActionText, { color: '#1D4ED8' }]}>Galeria</Text>
                </TouchableOpacity>

                {Platform.OS !== 'web' && (
                  <TouchableOpacity
                    style={[styles.coverActionBtn, { backgroundColor: '#DCFCE7', borderColor: '#BBF7D0' }]}
                    onPress={handleTakeCoverPhoto}
                    activeOpacity={0.75}
                  >
                    <Ionicons name="camera-outline" size={18} color="#15803D" />
                    <Text style={[styles.coverActionText, { color: '#15803D' }]}>Câmera</Text>
                  </TouchableOpacity>
                )}

                <Text style={{ fontSize: 11, color: colors.muted, marginTop: 4, textAlign: 'center' }}>
                  Proporção 3:4{'\n'}recomendada
                </Text>
              </View>
            </View>

            {/* ── Título ───────────────────────────────────────────────── */}
            <Text style={labelStyle}>Nome do Livro *</Text>
            <TextInput
              style={{ ...inputStyle, marginBottom: 12 }}
              value={form.title}
              onChangeText={v => setForm(f => ({ ...f, title: v }))}
              placeholderTextColor={colors.muted}
            />

            {/* ── Autor ────────────────────────────────────────────────── */}
            <Text style={labelStyle}>Autor *</Text>
            <TextInput
              style={{ ...inputStyle, marginBottom: 12 }}
              value={form.author}
              onChangeText={v => setForm(f => ({ ...f, author: v }))}
              placeholderTextColor={colors.muted}
            />

            {/* ── Editora ──────────────────────────────────────────────── */}
            <Text style={labelStyle}>Editora</Text>
            <TextInput
              style={{ ...inputStyle, marginBottom: 12 }}
              placeholder="Ex: Pearson, Atlas, Saraiva..."
              value={form.editora}
              onChangeText={v => setForm(f => ({ ...f, editora: v }))}
              placeholderTextColor={colors.muted}
            />

            {/* ── Ano + ISBN ───────────────────────────────────────────── */}
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={labelStyle}>Ano *</Text>
                <TextInput
                  style={inputStyle}
                  value={form.year}
                  onChangeText={v => setForm(f => ({ ...f, year: v }))}
                  keyboardType="numeric"
                  placeholderTextColor={colors.muted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={labelStyle}>ISBN *</Text>
                <TextInput
                  style={inputStyle}
                  value={form.isbn}
                  onChangeText={v => setForm(f => ({ ...f, isbn: v }))}
                  placeholderTextColor={colors.muted}
                />
              </View>
            </View>

            {/* ── Categoria ────────────────────────────────────────────── */}
            <Text style={labelStyle}>Categoria *</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setForm(f => ({ ...f, category: cat.id }))}
                  style={{
                    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
                    backgroundColor: form.category === cat.id ? '#009639' : colors.background,
                    borderWidth: 1.5, borderColor: form.category === cat.id ? '#009639' : colors.border,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '600', color: form.category === cat.id ? 'white' : colors.foreground }}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* ── Tipo ─────────────────────────────────────────────────── */}
            <Text style={labelStyle}>Tipo *</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
              {(['FÍSICO', 'PDF'] as const).map(t => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setForm(f => ({ ...f, type: t }))}
                  style={{
                    flex: 1, height: 44, borderRadius: 8,
                    alignItems: 'center', justifyContent: 'center',
                    backgroundColor: form.type === t ? '#009639' : colors.background,
                    borderWidth: 1.5, borderColor: form.type === t ? '#009639' : colors.border,
                  }}
                >
                  <Text style={{ fontSize: 14, fontWeight: '600', color: form.type === t ? 'white' : colors.foreground }}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* ── Campos condicionais FÍSICO ───────────────────────────── */}
            {form.type === 'FÍSICO' && (
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={labelStyle}>Estante *</Text>
                  <TextInput
                    style={inputStyle}
                    value={form.estante}
                    onChangeText={v => setForm(f => ({ ...f, estante: v }))}
                    placeholderTextColor={colors.muted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={labelStyle}>Prateleira *</Text>
                  <TextInput
                    style={inputStyle}
                    value={form.prateleira}
                    onChangeText={v => setForm(f => ({ ...f, prateleira: v }))}
                    placeholderTextColor={colors.muted}
                  />
                </View>
              </View>
            )}

            {/* ── Campos condicionais PDF ──────────────────────────────── */}
            {form.type === 'PDF' && (
              <View style={{ marginBottom: 12 }}>
                <Text style={labelStyle}>URL do PDF *</Text>
                <TextInput
                  style={inputStyle}
                  value={form.pdfUrl}
                  onChangeText={v => setForm(f => ({ ...f, pdfUrl: v }))}
                  autoCapitalize="none"
                  keyboardType="url"
                  placeholderTextColor={colors.muted}
                />
              </View>
            )}

            {/* ── Resumo ───────────────────────────────────────────────── */}
            <Text style={labelStyle}>Resumo *</Text>
            <TextInput
              style={{
                borderWidth: 1.5, borderColor: colors.border, borderRadius: 8,
                paddingHorizontal: 12, paddingTop: 10, color: colors.foreground,
                backgroundColor: colors.background, fontSize: 14, height: 100,
                textAlignVertical: 'top', marginBottom: 20,
              }}
              value={form.summary}
              onChangeText={v => setForm(f => ({ ...f, summary: v }))}
              multiline
              placeholderTextColor={colors.muted}
            />

            {/* ── Botões ───────────────────────────────────────────────── */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                onPress={() => router.push('/admin/gerenciar-livros' as Href)}
                style={{
                  flex: 1, height: 48, borderRadius: 10,
                  alignItems: 'center', justifyContent: 'center',
                  borderWidth: 1.5, borderColor: colors.border,
                }}
              >
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                disabled={loading}
                style={{
                  flex: 1, height: 48, borderRadius: 10,
                  alignItems: 'center', justifyContent: 'center',
                  backgroundColor: '#009639', opacity: loading ? 0.7 : 1,
                }}
              >
                <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>
                  {loading ? 'Salvando...' : 'Salvar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  toast: {
    position: 'absolute', top: 60, left: 16, right: 16, zIndex: 999,
    backgroundColor: '#009639', borderRadius: 10, padding: 12,
    flexDirection: 'row', alignItems: 'center',
  },
  header: {
    backgroundColor: '#009639', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16,
  },
  card: {
    borderRadius: 16, padding: 16, borderWidth: 1,
  },
  coverSection: {
    flexDirection: 'row', gap: 16, marginBottom: 16, alignItems: 'flex-start',
  },
  coverPreviewBox: {
    position: 'relative',
  },
  coverImage: {
    width: 90, height: 120, borderRadius: 8,
  },
  coverPlaceholder: {
    width: 90, height: 120, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  removeCoverBtn: {
    position: 'absolute', top: -8, right: -8,
    backgroundColor: 'white', borderRadius: 11,
  },
  coverActions: {
    flex: 1, gap: 10, justifyContent: 'center',
  },
  coverActionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 10, borderWidth: 1,
  },
  coverActionText: {
    fontSize: 14, fontWeight: '600',
  },
});
