import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator, StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColors } from '@/hooks/use-colors';
import { Ionicons } from '@expo/vector-icons';
import type { User } from '@/data/mockData';
import { defaultUsers } from '@/data/mockData';

function validateSenha(senha: string): string | null {
  if (senha.length < 8 || senha.length > 20) return 'A senha deve ter entre 8 e 20 caracteres.';
  if (!/[A-Z]/.test(senha)) return 'Deve conter pelo menos uma letra maiúscula.';
  if (!/[a-z]/.test(senha)) return 'Deve conter pelo menos uma letra minúscula.';
  if (!/[0-9]/.test(senha)) return 'Deve conter pelo menos um número.';
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(senha)) return 'Deve conter pelo menos um símbolo especial.';
  return null;
}

/** Indicador visual de força da senha */
function getPasswordStrength(senha: string): { level: number; label: string; color: string } {
  let score = 0;
  if (senha.length >= 8) score++;
  if (/[A-Z]/.test(senha)) score++;
  if (/[a-z]/.test(senha)) score++;
  if (/[0-9]/.test(senha)) score++;
  if (/[^A-Za-z0-9]/.test(senha)) score++;
  if (score <= 2) return { level: score, label: 'Fraca', color: '#EF4444' };
  if (score <= 3) return { level: score, label: 'Média', color: '#F59E0B' };
  if (score === 4) return { level: score, label: 'Boa', color: '#3B82F6' };
  return { level: score, label: 'Forte', color: '#009639' };
}

export default function ResetPasswordScreen() {
  const colors = useColors();
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [showSenha, setShowSenha] = useState(false);
  const [showConfirmar, setShowConfirmar] = useState(false);
  const [errors, setErrors] = useState<{ senha?: string; confirmar?: string; geral?: string }>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [sessionValid, setSessionValid] = useState(true);

  // Verifica se a sessão de recuperação está válida ao montar
  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem('recovery_session');
      if (!raw) { setSessionValid(false); return; }
      const session = JSON.parse(raw);
      if (!session.verified || Date.now() > session.expiry) {
        setSessionValid(false);
      }
    })();
  }, []);

  const strength = getPasswordStrength(senha);

  const handleSubmit = async () => {
    const errSenha = validateSenha(senha);
    const errConfirmar = senha !== confirmar ? 'As senhas não coincidem.' : undefined;
    if (errSenha || errConfirmar) {
      setErrors({ senha: errSenha || undefined, confirmar: errConfirmar });
      return;
    }
    setErrors({});
    setLoading(true);

    try {
      const raw = await AsyncStorage.getItem('recovery_session');
      if (!raw) {
        setErrors({ geral: 'Sessão expirada. Inicie o processo novamente.' });
        setLoading(false);
        return;
      }
      const session = JSON.parse(raw) as {
        email: string; matricula: string; code: string; expiry: number; verified: boolean;
      };

      if (!session.verified || Date.now() > session.expiry) {
        setErrors({ geral: 'Sessão expirada. Inicie o processo novamente.' });
        setLoading(false);
        return;
      }

      // Atualiza a senha do usuário no AsyncStorage
      const stored = await AsyncStorage.getItem('usuarios');
      const users: User[] = stored ? JSON.parse(stored) : defaultUsers;
      const updated = users.map(u =>
        u.matricula === session.matricula ? { ...u, senha } : u
      );
      await AsyncStorage.setItem('usuarios', JSON.stringify(updated));

      // Limpa a sessão de recuperação
      await AsyncStorage.removeItem('recovery_session');

      setSuccess(true);
    } catch {
      setErrors({ geral: 'Erro ao redefinir a senha. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  };

  // ─── Sessão inválida ───────────────────────────────────────────────────────
  if (!sessionValid) {
    return (
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
          <View style={{ alignItems: 'center' }}>
            <View style={[styles.iconCircle, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="warning-outline" size={36} color="#DC2626" />
            </View>
            <Text style={{ fontSize: 20, fontWeight: '700', color: colors.foreground, marginBottom: 12 }}>
              Sessão Inválida
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center', marginBottom: 28 }}>
              A sessão de recuperação expirou ou é inválida. Por favor, inicie o processo novamente.
            </Text>
            <TouchableOpacity
              onPress={() => router.replace('/(auth)/forgot-password' as Href)}
              style={styles.primaryButton}
              activeOpacity={0.8}
            >
              <Text style={{ color: 'white', fontSize: 15, fontWeight: '700' }}>Tentar Novamente</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ─── Sucesso ───────────────────────────────────────────────────────────────
  if (success) {
    return (
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
          <View style={{ alignItems: 'center' }}>
            <View style={[styles.iconCircle, { backgroundColor: '#E6F4EC' }]}>
              <Ionicons name="checkmark-circle" size={48} color="#009639" />
            </View>
            <Text style={{ fontSize: 24, fontWeight: '700', color: '#009639', marginBottom: 12 }}>
              Senha Redefinida!
            </Text>
            <Text style={{ fontSize: 15, color: colors.muted, textAlign: 'center', marginBottom: 32, lineHeight: 22 }}>
              Sua senha foi redefinida com sucesso. Faça login com sua nova senha.
            </Text>
            <TouchableOpacity
              onPress={() => router.replace('/(auth)/login' as Href)}
              style={styles.primaryButton}
              activeOpacity={0.8}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="log-in-outline" size={20} color="white" style={{ marginRight: 8 }} />
                <Text style={{ color: 'white', fontSize: 16, fontWeight: '700' }}>Ir para Login</Text>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ─── Formulário ────────────────────────────────────────────────────────────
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
          <View style={[styles.iconCircle, { backgroundColor: '#E6F4EC' }]}>
            <Ionicons name="lock-open-outline" size={36} color="#009639" />
          </View>
          <Text style={{ fontSize: 24, fontWeight: '700', color: colors.foreground, marginBottom: 8 }}>
            Nova Senha
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 }}>
            Crie uma nova senha segura para sua conta.
          </Text>
        </View>

        {/* Card do formulário */}
        <View style={[styles.card, { backgroundColor: colors.surface }]}>

          {/* Erro geral */}
          {errors.geral ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color="#DC2626" style={{ marginRight: 6 }} />
              <Text style={{ fontSize: 13, color: '#DC2626', flex: 1 }}>{errors.geral}</Text>
            </View>
          ) : null}

          {/* Nova senha */}
          <Text style={[styles.label, { color: colors.foreground }]}>Nova Senha</Text>
          <View style={[
            styles.inputWrapper,
            { borderColor: errors.senha ? '#EF4444' : colors.border, backgroundColor: colors.background },
          ]}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.muted} style={{ marginRight: 8 }} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Mínimo 8 caracteres"
              placeholderTextColor={colors.muted}
              value={senha}
              onChangeText={v => { setSenha(v); setErrors(e => ({ ...e, senha: undefined })); }}
              secureTextEntry={!showSenha}
              autoCapitalize="none"
              returnKeyType="next"
            />
            <TouchableOpacity onPress={() => setShowSenha(v => !v)} activeOpacity={0.7}>
              <Ionicons name={showSenha ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
            </TouchableOpacity>
          </View>
          {errors.senha ? (
            <Text style={{ color: '#EF4444', fontSize: 12, marginBottom: 8 }}>{errors.senha}</Text>
          ) : null}

          {/* Barra de força da senha */}
          {senha.length > 0 && (
            <View style={{ marginBottom: 16 }}>
              <View style={styles.strengthBarRow}>
                {[1, 2, 3, 4, 5].map(i => (
                  <View
                    key={i}
                    style={[
                      styles.strengthSegment,
                      { backgroundColor: i <= strength.level ? strength.color : colors.border },
                    ]}
                  />
                ))}
              </View>
              <Text style={{ fontSize: 12, color: strength.color, fontWeight: '600', marginTop: 4 }}>
                Força: {strength.label}
              </Text>
            </View>
          )}

          {/* Requisitos */}
          <View style={[styles.requirementsBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: colors.muted, marginBottom: 6 }}>
              Requisitos da senha:
            </Text>
            {[
              { check: senha.length >= 8, label: '8 a 20 caracteres' },
              { check: /[A-Z]/.test(senha), label: 'Uma letra maiúscula' },
              { check: /[a-z]/.test(senha), label: 'Uma letra minúscula' },
              { check: /[0-9]/.test(senha), label: 'Um número' },
              { check: /[^A-Za-z0-9]/.test(senha), label: 'Um símbolo especial (@, #, !, ...)' },
            ].map((req, i) => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 3 }}>
                <Ionicons
                  name={req.check ? 'checkmark-circle' : 'ellipse-outline'}
                  size={14}
                  color={req.check ? '#009639' : colors.muted}
                  style={{ marginRight: 6 }}
                />
                <Text style={{ fontSize: 12, color: req.check ? '#009639' : colors.muted }}>{req.label}</Text>
              </View>
            ))}
          </View>

          {/* Confirmar senha */}
          <Text style={[styles.label, { color: colors.foreground, marginTop: 4 }]}>Confirmar Nova Senha</Text>
          <View style={[
            styles.inputWrapper,
            {
              borderColor: errors.confirmar
                ? '#EF4444'
                : confirmar && confirmar === senha
                  ? '#009639'
                  : colors.border,
              backgroundColor: colors.background,
            },
          ]}>
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.muted} style={{ marginRight: 8 }} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Repita a nova senha"
              placeholderTextColor={colors.muted}
              value={confirmar}
              onChangeText={v => { setConfirmar(v); setErrors(e => ({ ...e, confirmar: undefined })); }}
              secureTextEntry={!showConfirmar}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            <TouchableOpacity onPress={() => setShowConfirmar(v => !v)} activeOpacity={0.7}>
              <Ionicons name={showConfirmar ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
            </TouchableOpacity>
          </View>
          {errors.confirmar ? (
            <Text style={{ color: '#EF4444', fontSize: 12, marginBottom: 8 }}>{errors.confirmar}</Text>
          ) : confirmar && confirmar === senha ? (
            <Text style={{ color: '#009639', fontSize: 12, marginBottom: 8 }}>✓ As senhas coincidem</Text>
          ) : null}

          {/* Botão confirmar */}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            style={[styles.primaryButton, { marginTop: 16, opacity: loading ? 0.7 : 1 }]}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="checkmark-circle-outline" size={20} color="white" style={{ marginRight: 8 }} />
                <Text style={{ color: 'white', fontSize: 16, fontWeight: '700' }}>Redefinir Senha</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  iconCircle: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  card: {
    borderRadius: 16, padding: 24,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  label: {
    fontSize: 14, fontWeight: '600', marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 12,
    height: 48, marginBottom: 4,
  },
  input: {
    flex: 1, fontSize: 15, paddingVertical: 0,
  },
  errorBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FEF2F2', borderRadius: 8, padding: 10,
    borderWidth: 1, borderColor: '#FECACA', marginBottom: 16,
  },
  strengthBarRow: {
    flexDirection: 'row', gap: 4, marginTop: 8,
  },
  strengthSegment: {
    flex: 1, height: 4, borderRadius: 2,
  },
  requirementsBox: {
    borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: '#009639', borderRadius: 10, height: 50,
    alignItems: 'center', justifyContent: 'center',
  },
});
