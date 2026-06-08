import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/use-colors';
import { Ionicons } from '@expo/vector-icons';

function validateMatricula(matricula: string): string | null {
  if (!/^\d+$/.test(matricula)) return 'A matrícula deve conter apenas números.';
  if (matricula.length === 6) return null;  // Administrador
  if (matricula.length === 8) return null;  // Servidor
  if (matricula.length === 14) return null; // Aluno
  return 'A matrícula deve ter 6 dígitos (administrador), 8 dígitos (servidor) ou 14 dígitos (aluno).';
}

function validateSenha(senha: string): string | null {
  if (senha.length < 8 || senha.length > 20) return 'A senha deve ter entre 8 e 20 caracteres.';
  if (!/[A-Z]/.test(senha)) return 'A senha deve conter pelo menos uma letra maiúscula.';
  if (!/[a-z]/.test(senha)) return 'A senha deve conter pelo menos uma letra minúscula.';
  if (!/[0-9]/.test(senha)) return 'A senha deve conter pelo menos um número.';
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(senha)) return 'A senha deve conter pelo menos um símbolo especial.';
  return null;
}

export default function LoginScreen() {
  const { login } = useAuth();
  const colors = useColors();
  const [matricula, setMatricula] = useState('');
  const [senha, setSenha] = useState('');
  const [showSenha, setShowSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ matricula?: string; senha?: string; geral?: string }>({});

  const handleLogin = async () => {
    const errMatricula = validateMatricula(matricula);
    const errSenha = validateSenha(senha);
    if (errMatricula || errSenha) {
      setErrors({ matricula: errMatricula || undefined, senha: errSenha || undefined });
      return;
    }
    setErrors({});
    setLoading(true);
    const result = await login(matricula, senha);
    setLoading(false);
    if (!result.success) {
      setErrors({ geral: result.error });
      return;
    }
    // Redirecionamento é feito automaticamente pelo index.tsx
    router.replace('/' as Href);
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
        {/* Header */}
        <View style={{ alignItems: 'center', marginBottom: 40 }}>
          <View style={{
            width: 80, height: 80, borderRadius: 40,
            backgroundColor: '#009639', alignItems: 'center', justifyContent: 'center',
            marginBottom: 16,
          }}>
            <Ionicons name="library" size={40} color="white" />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '700', color: colors.foreground, textAlign: 'center' }}>
            Biblioteca Digital
          </Text>
          <Text style={{ fontSize: 16, color: '#009639', fontWeight: '600', textAlign: 'center' }}>
            IFTO — Paraíso do Tocantins
          </Text>
        </View>

        {/* Card */}
        <View style={{
          backgroundColor: colors.surface, borderRadius: 16,
          padding: 24, shadowColor: '#000', shadowOpacity: 0.08,
          shadowRadius: 12, elevation: 4,
        }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.foreground, marginBottom: 24 }}>
            Entrar
          </Text>

          {/* Matrícula */}
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.foreground, marginBottom: 6 }}>
              Matrícula
            </Text>
            <View style={{
              flexDirection: 'row', alignItems: 'center',
              borderWidth: 1.5, borderColor: errors.matricula ? colors.error : colors.border,
              borderRadius: 10, backgroundColor: colors.background, paddingHorizontal: 12,
            }}>
              <Ionicons name="id-card-outline" size={18} color={colors.muted} style={{ marginRight: 8 }} />
              <TextInput
                style={{ flex: 1, height: 48, color: colors.foreground, fontSize: 16 }}
                placeholder="Digite sua matrícula"
                placeholderTextColor={colors.muted}
                value={matricula}
                onChangeText={setMatricula}
                keyboardType="numeric"
                autoCapitalize="none"
                returnKeyType="next"
              />
            </View>
            {errors.matricula && (
              <Text style={{ color: colors.error, fontSize: 12, marginTop: 4 }}>{errors.matricula}</Text>
            )}
          </View>

          {/* Senha */}
          <View style={{ marginBottom: 8 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.foreground, marginBottom: 6 }}>
              Senha
            </Text>
            <View style={{
              flexDirection: 'row', alignItems: 'center',
              borderWidth: 1.5, borderColor: errors.senha ? colors.error : colors.border,
              borderRadius: 10, backgroundColor: colors.background, paddingHorizontal: 12,
            }}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.muted} style={{ marginRight: 8 }} />
              <TextInput
                style={{ flex: 1, height: 48, color: colors.foreground, fontSize: 16 }}
                placeholder="Digite sua senha"
                placeholderTextColor={colors.muted}
                value={senha}
                onChangeText={setSenha}
                secureTextEntry={!showSenha}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity onPress={() => setShowSenha(v => !v)} style={{ padding: 4 }}>
                <Ionicons name={showSenha ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
              </TouchableOpacity>
            </View>
            {errors.senha && (
              <Text style={{ color: colors.error, fontSize: 12, marginTop: 4 }}>{errors.senha}</Text>
            )}
          </View>

          {/* Esqueci a senha */}
          <TouchableOpacity
            onPress={() => router.push('/(auth)/forgot-password' as Href)}
            style={{ alignSelf: 'flex-end', marginBottom: 20 }}
          >
            <Text style={{ color: '#009639', fontSize: 13, fontWeight: '500' }}>
              Esqueci minha senha
            </Text>
          </TouchableOpacity>

          {/* Erro geral */}
          {errors.geral && (
            <View style={{
              backgroundColor: '#FEE2E2', borderRadius: 8, padding: 12, marginBottom: 16,
              flexDirection: 'row', alignItems: 'center',
            }}>
              <Ionicons name="alert-circle-outline" size={18} color={colors.error} style={{ marginRight: 8 }} />
              <Text style={{ color: colors.error, fontSize: 14, flex: 1 }}>{errors.geral}</Text>
            </View>
          )}

          {/* Botão entrar */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            style={{
              backgroundColor: '#009639', borderRadius: 10, height: 50,
              alignItems: 'center', justifyContent: 'center',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={{ color: 'white', fontSize: 16, fontWeight: '700' }}>Entrar</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Info de credenciais */}
        <View style={{ marginTop: 24, padding: 16, backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: colors.muted, marginBottom: 8 }}>
            Credenciais de teste:
          </Text>
          <Text style={{ fontSize: 12, color: colors.muted }}>Admin (6 dígitos): 123456 / @Admin123</Text>
          <Text style={{ fontSize: 12, color: colors.muted }}>Servidor (8 dígitos): 20240001 / @Servidor1</Text>
          <Text style={{ fontSize: 12, color: colors.muted }}>Aluno (14 dígitos): 20211060630288 / @Felipe123</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
