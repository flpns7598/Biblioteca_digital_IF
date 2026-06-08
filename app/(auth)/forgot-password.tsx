import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColors } from '@/hooks/use-colors';
import { Ionicons } from '@expo/vector-icons';
import type { User } from '@/data/mockData';
import { defaultUsers } from '@/data/mockData';

/** Gera um código numérico de 6 dígitos */
function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export default function ForgotPasswordScreen() {
  const colors = useColors();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    const trimmed = email.trim().toLowerCase();

    if (!trimmed) {
      setError('Digite seu e-mail cadastrado.');
      return;
    }
    if (!trimmed.includes('@') || !trimmed.includes('.')) {
      setError('Digite um e-mail válido (ex: nome@email.com).');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Busca o usuário pelo e-mail no AsyncStorage
      const stored = await AsyncStorage.getItem('usuarios');
      const users: User[] = stored ? JSON.parse(stored) : defaultUsers;
      const found = users.find(u => u.email.toLowerCase() === trimmed);

      if (!found) {
        setError('Nenhuma conta encontrada com este e-mail.');
        setLoading(false);
        return;
      }

      // Gera o código de verificação e persiste temporariamente
      const code = generateCode();
      const expiry = Date.now() + 10 * 60 * 1000; // expira em 10 minutos
      await AsyncStorage.setItem(
        'recovery_session',
        JSON.stringify({ email: trimmed, matricula: found.matricula, code, expiry })
      );

      // Navega para a tela de verificação passando o e-mail (mascarado na UI)
      router.push(('/(auth)/verify-code?email=' + encodeURIComponent(trimmed)) as Href);
    } catch {
      setError('Erro ao processar a solicitação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  // Mascara o e-mail para exibição: jo***@email.com
  const maskEmail = (e: string) => {
    const [local, domain] = e.split('@');
    if (!domain) return e;
    const visible = local.slice(0, 2);
    return `${visible}***@${domain}`;
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Botão voltar */}
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 32 }}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#009639" />
          <Text style={{ color: '#009639', fontSize: 16, marginLeft: 6, fontWeight: '500' }}>Voltar</Text>
        </TouchableOpacity>

        {/* Ícone e título */}
        <View style={{ alignItems: 'center', marginBottom: 32 }}>
          <View style={{
            width: 72, height: 72, borderRadius: 36,
            backgroundColor: '#E6F4EC', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
          }}>
            <Ionicons name="mail-outline" size={36} color="#009639" />
          </View>
          <Text style={{ fontSize: 24, fontWeight: '700', color: colors.foreground, marginBottom: 8 }}>
            Esqueci minha senha
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 }}>
            Digite o e-mail cadastrado na sua conta. Enviaremos um código de verificação para ele.
          </Text>
        </View>

        {/* Card do formulário */}
        <View style={{
          backgroundColor: colors.surface, borderRadius: 16, padding: 24,
          shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
        }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: colors.foreground, marginBottom: 6 }}>
            E-mail cadastrado
          </Text>
          <View style={{
            flexDirection: 'row', alignItems: 'center',
            borderWidth: 1.5, borderColor: error ? '#EF4444' : colors.border,
            borderRadius: 10, backgroundColor: colors.background, paddingHorizontal: 12, marginBottom: 8,
          }}>
            <Ionicons name="mail-outline" size={18} color={colors.muted} style={{ marginRight: 8 }} />
            <TextInput
              style={{ flex: 1, height: 48, color: colors.foreground, fontSize: 15 }}
              placeholder="seu@email.com"
              placeholderTextColor={colors.muted}
              value={email}
              onChangeText={v => { setEmail(v); setError(''); }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
          </View>

          {error ? (
            <View style={{
              flexDirection: 'row', alignItems: 'center',
              backgroundColor: '#FEF2F2', borderRadius: 8, padding: 10,
              borderWidth: 1, borderColor: '#FECACA', marginBottom: 12,
            }}>
              <Ionicons name="alert-circle-outline" size={16} color="#DC2626" style={{ marginRight: 6 }} />
              <Text style={{ fontSize: 13, color: '#DC2626', flex: 1 }}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            style={{
              backgroundColor: '#009639', borderRadius: 10, height: 50,
              alignItems: 'center', justifyContent: 'center',
              opacity: loading ? 0.7 : 1, marginTop: 4,
            }}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="send-outline" size={18} color="white" style={{ marginRight: 8 }} />
                <Text style={{ color: 'white', fontSize: 16, fontWeight: '700' }}>Enviar Código</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Dica */}
        <View style={{
          marginTop: 20, padding: 14, backgroundColor: colors.surface,
          borderRadius: 12, borderWidth: 1, borderColor: colors.border,
          flexDirection: 'row', alignItems: 'flex-start',
        }}>
          <Ionicons name="information-circle-outline" size={18} color={colors.muted} style={{ marginRight: 8, marginTop: 1 }} />
          <Text style={{ fontSize: 12, color: colors.muted, flex: 1, lineHeight: 18 }}>
            Use o e-mail cadastrado no seu perfil. Se não lembrar, entre em contato com a biblioteca do campus.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
