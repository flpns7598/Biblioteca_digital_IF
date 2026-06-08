import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { defaultUsers, User } from '@/data/mockData';

function validateSenha(senha: string): string | null {
  if (senha.length < 8 || senha.length > 20) return 'A senha deve ter entre 8 e 20 caracteres.';
  if (!/[A-Z]/.test(senha)) return 'Deve conter pelo menos uma letra maiúscula.';
  if (!/[a-z]/.test(senha)) return 'Deve conter pelo menos uma letra minúscula.';
  if (!/[0-9]/.test(senha)) return 'Deve conter pelo menos um número.';
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(senha)) return 'Deve conter pelo menos um símbolo especial.';
  return null;
}

export default function CadastrarUsuarioScreen() {
  const colors = useColors();
  const [form, setForm] = useState({
    nome: '',
    tipo: 'aluno' as 'aluno' | 'servidor' | 'administrador',
    matricula: '',
    senha: '',
    dataNascimento: '',
    email: '',
  });
  const [showSenha, setShowSenha] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const tipoOptions: { value: 'aluno' | 'servidor' | 'administrador'; label: string }[] = [
    { value: 'aluno', label: 'Aluno' },
    { value: 'servidor', label: 'Servidor' },
    { value: 'administrador', label: 'Administrador' },
  ];

  const matriculaPlaceholder =
    form.tipo === 'administrador' ? '6 dígitos' :
    form.tipo === 'servidor' ? '8 dígitos' : '14 dígitos';
  const matriculaLength =
    form.tipo === 'administrador' ? 6 :
    form.tipo === 'servidor' ? 8 : 14;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.nome) errs.nome = 'Nome é obrigatório.';
    if (!form.matricula || form.matricula.length !== matriculaLength) {
      const tipoLabel = form.tipo === 'administrador' ? 'administrador (6)' : form.tipo === 'servidor' ? 'servidor (8)' : 'aluno (14)';
      errs.matricula = `A matrícula do ${tipoLabel} deve ter ${matriculaLength} dígitos.`;
    }
    const errSenha = validateSenha(form.senha);
    if (errSenha) errs.senha = errSenha;
    if (!form.dataNascimento) errs.dataNascimento = 'Data de nascimento é obrigatória.';
    if (!form.email || !form.email.includes('@')) errs.email = 'Email inválido.';
    return errs;
  };

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem('usuarios');
      const users: User[] = stored ? JSON.parse(stored) : defaultUsers;
      if (users.some(u => u.matricula === form.matricula)) {
        setErrors({ matricula: 'Matrícula já cadastrada.' });
        setLoading(false);
        return;
      }
      const newUser: User = {
        id: `user-${Date.now()}`,
        matricula: form.matricula,
        senha: form.senha,
        nome: form.nome,
        tipo: form.tipo,
        email: form.email,
        dataNascimento: form.dataNascimento,
        dataCadastro: new Date().toISOString().split('T')[0],
      };
      users.push(newUser);
      await AsyncStorage.setItem('usuarios', JSON.stringify(users));
      showToast('Usuário cadastrado com sucesso!');
      setForm({ nome: '', tipo: 'aluno', matricula: '', senha: '', dataNascimento: '', email: '' });
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível cadastrar o usuário.');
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
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Cadastrar Usuário</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border }}>
            {/* Nome */}
            <Text style={labelStyle}>Nome Completo *</Text>
            <TextInput style={{ ...inputStyle, marginBottom: errors.nome ? 4 : 12 }} placeholder="Nome completo" placeholderTextColor={colors.muted}
              value={form.nome} onChangeText={v => setForm(f => ({ ...f, nome: v }))} />
            {errors.nome && <Text style={{ color: colors.error, fontSize: 12, marginBottom: 10 }}>{errors.nome}</Text>}

            {/* Tipo */}
            <Text style={labelStyle}>Tipo de Usuário *</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {tipoOptions.map(opt => (
                <TouchableOpacity key={opt.value} onPress={() => setForm(f => ({ ...f, tipo: opt.value, matricula: '' }))}
                  style={{
                    flex: 1, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
                    backgroundColor: form.tipo === opt.value ? '#009639' : colors.background,
                    borderWidth: 1.5, borderColor: form.tipo === opt.value ? '#009639' : colors.border,
                  }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: form.tipo === opt.value ? 'white' : colors.foreground }}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Matrícula */}
            <Text style={labelStyle}>Matrícula * ({matriculaPlaceholder})</Text>
            <TextInput style={{ ...inputStyle, marginBottom: errors.matricula ? 4 : 12 }}
              placeholder={matriculaPlaceholder} placeholderTextColor={colors.muted}
              value={form.matricula} onChangeText={v => setForm(f => ({ ...f, matricula: v.replace(/\D/g, '') }))}
              keyboardType="numeric" maxLength={matriculaLength} />
            {errors.matricula && <Text style={{ color: colors.error, fontSize: 12, marginBottom: 10 }}>{errors.matricula}</Text>}

            {/* Senha */}
            <Text style={labelStyle}>Senha *</Text>
            <View style={{
              flexDirection: 'row', alignItems: 'center',
              borderWidth: 1.5, borderColor: errors.senha ? colors.error : colors.border,
              borderRadius: 8, backgroundColor: colors.background, paddingHorizontal: 12,
              marginBottom: errors.senha ? 4 : 12,
            }}>
              <TextInput style={{ flex: 1, height: 44, color: colors.foreground, fontSize: 14 }}
                placeholder="Senha" placeholderTextColor={colors.muted}
                value={form.senha} onChangeText={v => setForm(f => ({ ...f, senha: v }))}
                secureTextEntry={!showSenha} autoCapitalize="none" />
              <TouchableOpacity onPress={() => setShowSenha(v => !v)}>
                <Ionicons name={showSenha ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
              </TouchableOpacity>
            </View>
            {errors.senha && <Text style={{ color: colors.error, fontSize: 12, marginBottom: 10 }}>{errors.senha}</Text>}

            {/* Data de nascimento */}
            <Text style={labelStyle}>Data de Nascimento *</Text>
            <TextInput style={{ ...inputStyle, marginBottom: errors.dataNascimento ? 4 : 12 }}
              placeholder="AAAA-MM-DD" placeholderTextColor={colors.muted}
              value={form.dataNascimento} onChangeText={v => setForm(f => ({ ...f, dataNascimento: v }))} />
            {errors.dataNascimento && <Text style={{ color: colors.error, fontSize: 12, marginBottom: 10 }}>{errors.dataNascimento}</Text>}

            {/* Email */}
            <Text style={labelStyle}>Email Institucional *</Text>
            <TextInput style={{ ...inputStyle, marginBottom: errors.email ? 4 : 20 }}
              placeholder="email@ifto.edu.br" placeholderTextColor={colors.muted}
              value={form.email} onChangeText={v => setForm(f => ({ ...f, email: v }))}
              keyboardType="email-address" autoCapitalize="none" />
            {errors.email && <Text style={{ color: colors.error, fontSize: 12, marginBottom: 16 }}>{errors.email}</Text>}

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={() => router.push('/admin' as Href)}
                style={{ flex: 1, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSave} disabled={loading}
                style={{ flex: 1, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#009639', opacity: loading ? 0.7 : 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>{loading ? 'Salvando...' : 'Cadastrar Usuário'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
