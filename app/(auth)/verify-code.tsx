import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator, StyleSheet,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { Href } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColors } from '@/hooks/use-colors';
import { Ionicons } from '@expo/vector-icons';

const CODE_LENGTH = 6;
const RESEND_COOLDOWN = 60; // segundos

/** Mascara o e-mail: jo***@email.com */
function maskEmail(e: string): string {
  const [local, domain] = e.split('@');
  if (!domain) return e;
  const visible = local.slice(0, 2);
  return `${visible}***@${domain}`;
}

/** Gera código de 6 dígitos */
function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export default function VerifyCodeScreen() {
  const colors = useColors();
  const { email } = useLocalSearchParams<{ email: string }>();
  const decodedEmail = email ? decodeURIComponent(email) : '';

  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(RESEND_COOLDOWN);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef<(TextInput | null)[]>(Array(CODE_LENGTH).fill(null));

  // Countdown do reenvio
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown(v => {
        if (v <= 1) { clearInterval(timer); return 0; }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Foca o primeiro campo ao montar
  useEffect(() => {
    setTimeout(() => inputRefs.current[0]?.focus(), 300);
  }, []);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleDigitChange = (value: string, index: number) => {
    // Aceita apenas dígitos
    const digit = value.replace(/\D/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = digit;
    setDigits(newDigits);
    setError('');

    // Avança para o próximo campo automaticamente
    if (digit && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Se todos preenchidos, valida automaticamente
    if (digit && index === CODE_LENGTH - 1) {
      const fullCode = [...newDigits.slice(0, CODE_LENGTH - 1), digit].join('');
      if (fullCode.length === CODE_LENGTH) {
        handleVerify(fullCode);
      }
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace') {
      if (digits[index]) {
        // Apaga o dígito atual
        const newDigits = [...digits];
        newDigits[index] = '';
        setDigits(newDigits);
      } else if (index > 0) {
        // Volta para o campo anterior
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        setDigits(newDigits);
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleVerify = async (codeOverride?: string) => {
    const enteredCode = codeOverride ?? digits.join('');
    if (enteredCode.length < CODE_LENGTH) {
      setError('Digite todos os 6 dígitos do código.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const raw = await AsyncStorage.getItem('recovery_session');
      if (!raw) {
        setError('Sessão expirada. Solicite um novo código.');
        setLoading(false);
        return;
      }

      const session = JSON.parse(raw) as {
        email: string; matricula: string; code: string; expiry: number;
      };

      if (Date.now() > session.expiry) {
        await AsyncStorage.removeItem('recovery_session');
        setError('Código expirado. Solicite um novo código.');
        setLoading(false);
        return;
      }

      if (enteredCode !== session.code) {
        setError('Código incorreto. Verifique e tente novamente.');
        setLoading(false);
        return;
      }

      // Código correto — marca sessão como verificada
      await AsyncStorage.setItem(
        'recovery_session',
        JSON.stringify({ ...session, verified: true })
      );

      router.push('/(auth)/reset-password' as Href);
    } catch {
      setError('Erro ao verificar o código. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setResending(true);
    setError('');

    try {
      const raw = await AsyncStorage.getItem('recovery_session');
      if (!raw) {
        setError('Sessão inválida. Volte e tente novamente.');
        setResending(false);
        return;
      }
      const session = JSON.parse(raw);
      const newCode = generateCode();
      const newExpiry = Date.now() + 10 * 60 * 1000;
      await AsyncStorage.setItem(
        'recovery_session',
        JSON.stringify({ ...session, code: newCode, expiry: newExpiry, verified: false })
      );
      // Limpa os campos
      setDigits(Array(CODE_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
      setResendCooldown(RESEND_COOLDOWN);
    } catch {
      setError('Erro ao reenviar o código. Tente novamente.');
    } finally {
      setResending(false);
    }
  };

  const isComplete = digits.every(d => d !== '');

  // ─── Render ────────────────────────────────────────────────────────────────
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
          <View style={styles.iconCircle}>
            <Ionicons name="keypad-outline" size={36} color="#009639" />
          </View>
          <Text style={{ fontSize: 24, fontWeight: '700', color: colors.foreground, marginBottom: 8 }}>
            Verificação
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 }}>
            Digite o código de 6 dígitos enviado para
          </Text>
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#009639', marginTop: 4 }}>
            {maskEmail(decodedEmail)}
          </Text>
        </View>

        {/* Card */}
        <View style={[styles.card, { backgroundColor: colors.surface }]}>

          {/* 6 caixinhas de dígito */}
          <View style={styles.codeRow}>
            {Array.from({ length: CODE_LENGTH }).map((_, i) => (
              <TextInput
                key={i}
                ref={ref => { inputRefs.current[i] = ref; }}
                style={[
                  styles.codeBox,
                  {
                    borderColor: error
                      ? '#EF4444'
                      : digits[i]
                        ? '#009639'
                        : colors.border,
                    backgroundColor: digits[i] ? '#E6F4EC' : colors.background,
                    color: colors.foreground,
                  },
                ]}
                value={digits[i]}
                onChangeText={v => handleDigitChange(v, i)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
                keyboardType="number-pad"
                maxLength={1}
                textAlign="center"
                selectTextOnFocus
                caretHidden
              />
            ))}
          </View>

          {/* Mensagem de erro */}
          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color="#DC2626" style={{ marginRight: 6 }} />
              <Text style={{ fontSize: 13, color: '#DC2626', flex: 1 }}>{error}</Text>
            </View>
          ) : null}

          {/* Botão confirmar */}
          <TouchableOpacity
            onPress={() => handleVerify()}
            disabled={loading || !isComplete}
            style={[
              styles.confirmButton,
              { opacity: loading || !isComplete ? 0.5 : 1 },
            ]}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="checkmark-circle-outline" size={20} color="white" style={{ marginRight: 8 }} />
                <Text style={{ color: 'white', fontSize: 16, fontWeight: '700' }}>Confirmar Código</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Reenviar código */}
          <View style={{ alignItems: 'center', marginTop: 20 }}>
            <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 8 }}>
              Não recebeu o código?
            </Text>
            <TouchableOpacity
              onPress={handleResend}
              disabled={resendCooldown > 0 || resending}
              activeOpacity={0.7}
            >
              {resending ? (
                <ActivityIndicator size="small" color="#009639" />
              ) : resendCooldown > 0 ? (
                <Text style={{ fontSize: 14, color: colors.muted }}>
                  Reenviar em{' '}
                  <Text style={{ fontWeight: '700', color: '#009639' }}>
                    {resendCooldown}s
                  </Text>
                </Text>
              ) : (
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#009639' }}>
                  Reenviar código
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Dica de validade */}
        <View style={[styles.tipBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="time-outline" size={16} color={colors.muted} style={{ marginRight: 8 }} />
          <Text style={{ fontSize: 12, color: colors.muted, flex: 1, lineHeight: 18 }}>
            O código é válido por 10 minutos. Verifique também a pasta de spam.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  iconCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#E6F4EC',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  card: {
    borderRadius: 16, padding: 24,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  codeRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginBottom: 20, gap: 8,
  },
  codeBox: {
    flex: 1, height: 56,
    borderWidth: 2, borderRadius: 12,
    fontSize: 24, fontWeight: '700',
    textAlign: 'center',
  },
  errorBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FEF2F2', borderRadius: 8, padding: 10,
    borderWidth: 1, borderColor: '#FECACA', marginBottom: 16,
  },
  confirmButton: {
    backgroundColor: '#009639', borderRadius: 10, height: 50,
    alignItems: 'center', justifyContent: 'center',
  },
  tipBox: {
    marginTop: 20, padding: 14, borderRadius: 12, borderWidth: 1,
    flexDirection: 'row', alignItems: 'flex-start',
  },
});
