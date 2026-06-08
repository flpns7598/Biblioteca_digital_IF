import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Switch, ScrollView,
  Alert, Platform, Image, Modal, StyleSheet, ActivityIndicator, TextInput,
} from 'react-native';
import { router } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { addFeedback, CATEGORIAS, type FeedbackCategoria } from '@/services/FeedbackService';

export default function SettingsScreen() {
  const colors = useColors();
  const { colorScheme, setColorScheme } = useColorScheme();
  const { user, logout, updateAvatar, removeAvatar, changePassword } = useAuth();
  const { permissionGranted, requestPermission } = useNotifications();
  const isDark = colorScheme === 'dark';

  // ── Estado da foto de perfil ─────────────────────────────────────────────
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);

  // ── Estado do modal de feedback ───────────────────────────────────────────
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackCategoria, setFeedbackCategoria] = useState<FeedbackCategoria>('sugestao');
  const [feedbackMensagem, setFeedbackMensagem] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const MAX_FEEDBACK = 1000;

  const resetFeedback = () => {
    setFeedbackCategoria('sugestao');
    setFeedbackMensagem('');
    setFeedbackSuccess(false);
  };

  const handleEnviarFeedback = async () => {
    if (!feedbackMensagem.trim()) return;
    setFeedbackLoading(true);
    try {
      await addFeedback({
        usuarioNome: user?.nome || 'Usuário',
        usuarioMatricula: user?.matricula || '',
        categoria: feedbackCategoria,
        mensagem: feedbackMensagem.trim(),
      });
      setFeedbackSuccess(true);
      setTimeout(() => {
        setShowFeedbackModal(false);
        resetFeedback();
      }, 2200);
    } catch {
      Alert.alert('Erro', 'Não foi possível enviar o feedback. Tente novamente.');
    } finally {
      setFeedbackLoading(false);
    }
  };

  // ── Estado do modal de alterar senha ─────────────────────────────────────
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    senhaAtual: '',
    novaSenha: '',
    confirmarSenha: '',
  });
  const [showSenhaAtual, setShowSenhaAtual] = useState(false);
  const [showNovaSenha, setShowNovaSenha] = useState(false);
  const [showConfirmar, setShowConfirmar] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // ─── Helpers ──────────────────────────────────────────────────────────────

  const tipoLabel: Record<string, string> = {
    aluno: 'Aluno',
    servidor: 'Servidor',
    administrador: 'Administrador',
  };

  const resetPasswordForm = () => {
    setPasswordForm({ senhaAtual: '', novaSenha: '', confirmarSenha: '' });
    setPasswordError('');
    setPasswordSuccess(false);
    setShowSenhaAtual(false);
    setShowNovaSenha(false);
    setShowConfirmar(false);
  };

  // ─── Handlers de tema e notificações ─────────────────────────────────────

  const handleToggleNotifications = async () => {
    if (!permissionGranted) {
      const granted = await requestPermission();
      if (!granted) {
        Alert.alert(
          'Permissão Necessária',
          'Para ativar notificações, acesse as configurações do seu dispositivo e ative as notificações para este aplicativo.',
          [{ text: 'OK' }]
        );
      }
    }
  };

  const handleToggleTheme = () => {
    setColorScheme?.(isDark ? 'light' : 'dark');
  };

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja realmente sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair', style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login' as Href);
        },
      },
    ]);
  };

  // ─── Handlers de foto de perfil ───────────────────────────────────────────

  const handlePickFromGallery = async () => {
    setShowAvatarModal(false);
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão Necessária', 'Precisamos de acesso à sua galeria para alterar a foto de perfil.', [{ text: 'OK' }]);
        return;
      }
      setAvatarLoading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        await updateAvatar(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível acessar a galeria. Tente novamente.');
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleTakePhoto = async () => {
    setShowAvatarModal(false);
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão Necessária', 'Precisamos de acesso à câmera para tirar uma nova foto.', [{ text: 'OK' }]);
        return;
      }
      setAvatarLoading(true);
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        await updateAvatar(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível acessar a câmera. Tente novamente.');
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setShowAvatarModal(false);
    Alert.alert('Remover Foto', 'Deseja remover sua foto de perfil?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: async () => { await removeAvatar(); } },
    ]);
  };

  // ─── Handlers de alteração de senha ──────────────────────────────────────

  const validatePassword = (senha: string): string | null => {
    if (senha.length < 8) return 'A senha deve ter pelo menos 8 caracteres.';
    if (!/[A-Z]/.test(senha)) return 'A senha deve conter pelo menos uma letra maiúscula.';
    if (!/[0-9]/.test(senha)) return 'A senha deve conter pelo menos um número.';
    if (!/[^A-Za-z0-9]/.test(senha)) return 'A senha deve conter pelo menos um caractere especial (ex: @, #, !).';
    return null;
  };

  const handleChangePassword = async () => {
    setPasswordError('');

    if (!passwordForm.senhaAtual || !passwordForm.novaSenha || !passwordForm.confirmarSenha) {
      setPasswordError('Preencha todos os campos.');
      return;
    }
    if (passwordForm.novaSenha === passwordForm.senhaAtual) {
      setPasswordError('A nova senha deve ser diferente da senha atual.');
      return;
    }
    const validationError = validatePassword(passwordForm.novaSenha);
    if (validationError) {
      setPasswordError(validationError);
      return;
    }
    if (passwordForm.novaSenha !== passwordForm.confirmarSenha) {
      setPasswordError('A nova senha e a confirmação não coincidem.');
      return;
    }

    setPasswordLoading(true);
    const result = await changePassword(passwordForm.senhaAtual, passwordForm.novaSenha);
    setPasswordLoading(false);

    if (!result.success) {
      setPasswordError(result.error || 'Erro ao alterar senha.');
      return;
    }

    setPasswordSuccess(true);
    setTimeout(() => {
      setShowPasswordModal(false);
      resetPasswordForm();
    }, 2000);
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={{ backgroundColor: '#009639', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>Configurações</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>

        {/* ── Perfil ──────────────────────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.profileRow}>
            <TouchableOpacity onPress={() => setShowAvatarModal(true)} activeOpacity={0.8} style={styles.avatarWrapper}>
              {avatarLoading ? (
                <View style={[styles.avatarCircle, { backgroundColor: '#009639' }]}>
                  <ActivityIndicator size="small" color="white" />
                </View>
              ) : user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatarCircle} resizeMode="cover" />
              ) : (
                <View style={[styles.avatarCircle, { backgroundColor: '#009639' }]}>
                  <Ionicons name="person" size={28} color="white" />
                </View>
              )}
              <View style={styles.editBadge}>
                <Ionicons name="camera" size={11} color="white" />
              </View>
            </TouchableOpacity>

            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: '700', color: colors.foreground }}>
                {user?.nome || 'Usuário'}
              </Text>
              <View style={styles.tipoBadge}>
                <Text style={styles.tipoText}>{tipoLabel[user?.tipo || 'aluno'] || 'Aluno'}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowAvatarModal(true)} style={{ marginTop: 6 }} activeOpacity={0.7}>
                <Text style={{ fontSize: 12, color: '#009639', fontWeight: '600' }}>
                  {user?.avatar ? 'Alterar foto de perfil' : 'Adicionar foto de perfil'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Dados do usuário */}
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="id-card-outline" size={16} color={colors.muted} style={{ marginRight: 8 }} />
              <Text style={{ fontSize: 13, color: colors.muted }}>
                <Text style={{ fontWeight: '600' }}>Matrícula: </Text>{user?.matricula}
              </Text>
            </View>
            {user?.email && (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="mail-outline" size={16} color={colors.muted} style={{ marginRight: 8 }} />
                <Text style={{ fontSize: 13, color: colors.muted }}>
                  <Text style={{ fontWeight: '600' }}>Email: </Text>{user.email}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* ── Segurança ───────────────────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.muted }]}>Segurança</Text>
          <TouchableOpacity
            onPress={() => { resetPasswordForm(); setShowPasswordModal(true); }}
            style={[styles.securityRow, { borderColor: colors.border }]}
            activeOpacity={0.75}
          >
            <View style={[styles.securityIcon, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="lock-closed-outline" size={20} color="#D97706" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>Alterar Senha</Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>
                Atualize sua senha de acesso
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>
        </View>

        {/* ── Notificações ────────────────────────────────────────────────── */}
        {Platform.OS !== 'web' && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionLabel, { color: colors.muted }]}>Notificações</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <Ionicons
                  name={permissionGranted ? 'notifications' : 'notifications-off-outline'}
                  size={20}
                  color={permissionGranted ? '#009639' : colors.muted}
                  style={{ marginRight: 10 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>Alertas Push</Text>
                  <Text style={{ fontSize: 12, color: permissionGranted ? '#009639' : colors.muted }}>
                    {permissionGranted ? 'Ativado' : 'Desativado — toque para ativar'}
                  </Text>
                </View>
              </View>
              <Switch
                value={permissionGranted}
                onValueChange={handleToggleNotifications}
                trackColor={{ false: colors.border, true: '#009639' }}
                thumbColor="white"
              />
            </View>
            {permissionGranted && (
              <View style={{ gap: 8 }}>
                {[
                  { icon: 'bookmark-outline' as const, label: 'Confirmação de reserva' },
                  { icon: 'checkmark-circle-outline' as const, label: 'Aprovação de empréstimo' },
                  { icon: 'time-outline' as const, label: 'Lembrete 1 dia antes da devolução' },
                  { icon: 'alert-circle-outline' as const, label: 'Alerta no dia da devolução' },
                ].map((item, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name={item.icon} size={14} color="#009639" style={{ marginRight: 8 }} />
                    <Text style={{ fontSize: 13, color: colors.muted }}>{item.label}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* ── Aparência ───────────────────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.muted }]}>Aparência</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name={isDark ? 'moon-outline' : 'sunny-outline'} size={20} color={colors.foreground} style={{ marginRight: 10 }} />
              <View>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>
                  {isDark ? 'Modo Escuro' : 'Modo Claro'}
                </Text>
                <Text style={{ fontSize: 12, color: colors.muted }}>
                  {isDark ? 'Tema escuro ativado' : 'Tema claro ativado'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleToggleTheme}
              trackColor={{ false: colors.border, true: '#009639' }}
              thumbColor="white"
            />
          </View>
        </View>

        {/* ── Feedback ────────────────────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.muted }]}>Feedback</Text>
          <TouchableOpacity
            onPress={() => { resetFeedback(); setShowFeedbackModal(true); }}
            style={[styles.securityRow, { borderColor: colors.border }]}
            activeOpacity={0.75}
          >
            <View style={[styles.securityIcon, { backgroundColor: '#EDE9FE' }]}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color="#7C3AED" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>Enviar Feedback</Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>
                Sugestões, elogios ou problemas
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>
        </View>

        {/* ── Sobre ───────────────────────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.muted }]}>Sobre</Text>
          <View style={{ gap: 8 }}>
            {[
              { label: 'Aplicativo', value: 'Biblioteca Digital IFTO' },
              { label: 'Campus', value: 'Paraíso do Tocantins' },
              { label: 'Versão', value: '1.0.0' },
            ].map((item, i) => (
              <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 14, color: colors.foreground }}>{item.label}</Text>
                <Text style={{ fontSize: 14, color: colors.muted }}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Sair ────────────────────────────────────────────────────────── */}
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton} activeOpacity={0.75}>
          <Ionicons name="log-out-outline" size={20} color="#DC2626" style={{ marginRight: 8 }} />
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#DC2626' }}>Sair da Conta</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ── Modal de opções de foto ──────────────────────────────────────── */}
      <Modal visible={showAvatarModal} transparent animationType="slide" onRequestClose={() => setShowAvatarModal(false)}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowAvatarModal(false)}>
          <View style={[styles.modalSheet, { backgroundColor: colors.surface }]} onStartShouldSetResponder={() => true}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Foto de Perfil</Text>

            <View style={styles.previewContainer}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.previewImage} resizeMode="cover" />
              ) : (
                <View style={[styles.previewImage, styles.previewPlaceholder]}>
                  <Ionicons name="person" size={48} color="white" />
                </View>
              )}
            </View>

            <View style={styles.optionList}>
              <TouchableOpacity style={[styles.optionRow, { borderColor: colors.border }]} onPress={handlePickFromGallery} activeOpacity={0.7}>
                <View style={[styles.optionIcon, { backgroundColor: '#DBEAFE' }]}>
                  <Ionicons name="images-outline" size={22} color="#1D4ED8" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optionLabel, { color: colors.foreground }]}>Escolher da Galeria</Text>
                  <Text style={[styles.optionSub, { color: colors.muted }]}>Selecione uma foto do seu dispositivo</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </TouchableOpacity>

              {Platform.OS !== 'web' && (
                <TouchableOpacity style={[styles.optionRow, { borderColor: colors.border }]} onPress={handleTakePhoto} activeOpacity={0.7}>
                  <View style={[styles.optionIcon, { backgroundColor: '#DCFCE7' }]}>
                    <Ionicons name="camera-outline" size={22} color="#15803D" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.optionLabel, { color: colors.foreground }]}>Tirar uma Foto</Text>
                    <Text style={[styles.optionSub, { color: colors.muted }]}>Use a câmera do dispositivo</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                </TouchableOpacity>
              )}

              {user?.avatar && (
                <TouchableOpacity style={[styles.optionRow, { borderColor: colors.border }]} onPress={handleRemoveAvatar} activeOpacity={0.7}>
                  <View style={[styles.optionIcon, { backgroundColor: '#FEE2E2' }]}>
                    <Ionicons name="trash-outline" size={22} color="#DC2626" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.optionLabel, { color: '#DC2626' }]}>Remover Foto</Text>
                    <Text style={[styles.optionSub, { color: colors.muted }]}>Voltar ao avatar padrão</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#EF4444" />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity style={[styles.cancelButton, { borderColor: colors.border }]} onPress={() => setShowAvatarModal(false)} activeOpacity={0.7}>
              <Text style={{ fontSize: 16, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>


      {/* ── Modal de Feedback ─────────────────────────────────────────────── */}
      <Modal
        visible={showFeedbackModal}
        transparent
        animationType="slide"
        onRequestClose={() => { setShowFeedbackModal(false); resetFeedback(); }}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => { setShowFeedbackModal(false); resetFeedback(); }}
        >
          <View
            style={[styles.modalSheet, { backgroundColor: colors.surface }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Enviar Feedback</Text>

            {feedbackSuccess ? (
              <View style={styles.successContainer}>
                <View style={styles.successIcon}>
                  <Ionicons name="checkmark-circle" size={56} color="#7C3AED" />
                </View>
                <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground, textAlign: 'center', marginBottom: 8 }}>
                  Feedback Enviado!
                </Text>
                <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center' }}>
                  Obrigado pela sua contribuição. Sua mensagem foi registrada.
                </Text>
              </View>
            ) : (
              <View style={{ gap: 16 }}>
                <View>
                  <Text style={[styles.inputLabel, { color: colors.foreground }]}>Categoria</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {CATEGORIAS.map((cat) => (
                      <TouchableOpacity
                        key={cat.value}
                        onPress={() => setFeedbackCategoria(cat.value)}
                        style={{
                          flexDirection: 'row', alignItems: 'center',
                          paddingHorizontal: 12, paddingVertical: 8,
                          borderRadius: 20, borderWidth: 1.5,
                          borderColor: feedbackCategoria === cat.value ? cat.color : colors.border,
                          backgroundColor: feedbackCategoria === cat.value ? cat.color + '20' : colors.background,
                        }}
                        activeOpacity={0.75}
                      >
                        <Ionicons
                          name={cat.icon as any}
                          size={15}
                          color={feedbackCategoria === cat.value ? cat.color : colors.muted}
                          style={{ marginRight: 5 }}
                        />
                        <Text style={{
                          fontSize: 13, fontWeight: '600',
                          color: feedbackCategoria === cat.value ? cat.color : colors.muted,
                        }}>{cat.label}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                    <Text style={[styles.inputLabel, { color: colors.foreground }]}>Mensagem</Text>
                    <Text style={{ fontSize: 12, color: feedbackMensagem.length > MAX_FEEDBACK * 0.9 ? '#EF4444' : colors.muted }}>
                      {feedbackMensagem.length}/{MAX_FEEDBACK}
                    </Text>
                  </View>
                  <TextInput
                    style={[styles.textInput, {
                      color: colors.foreground,
                      borderWidth: 1.5,
                      borderColor: feedbackMensagem.length >= MAX_FEEDBACK ? '#EF4444' : colors.border,
                      borderRadius: 10, padding: 12, height: 120,
                      textAlignVertical: 'top', backgroundColor: colors.background,
                    }]}
                    placeholder="Descreva sua sugestão, problema ou elogio..."
                    placeholderTextColor={colors.muted}
                    multiline
                    maxLength={MAX_FEEDBACK}
                    value={feedbackMensagem}
                    onChangeText={setFeedbackMensagem}
                  />
                  {feedbackMensagem.length >= MAX_FEEDBACK && (
                    <Text style={{ fontSize: 11, color: '#EF4444', marginTop: 4 }}>Limite de {MAX_FEEDBACK} caracteres atingido.</Text>
                  )}
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity
                    onPress={() => { setShowFeedbackModal(false); resetFeedback(); }}
                    style={[styles.cancelButton, { flex: 1, borderColor: colors.border }]}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 15, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleEnviarFeedback}
                    disabled={feedbackLoading || !feedbackMensagem.trim()}
                    style={[styles.saveButton, { flex: 1, backgroundColor: '#7C3AED', opacity: (feedbackLoading || !feedbackMensagem.trim()) ? 0.5 : 1 }]}
                    activeOpacity={0.75}
                  >
                    {feedbackLoading
                      ? <ActivityIndicator size="small" color="white" />
                      : <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>Enviar</Text>}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ── Modal de alterar senha ───────────────────────────────────────── */}
      <Modal
        visible={showPasswordModal}
        transparent
        animationType="slide"
        onRequestClose={() => { setShowPasswordModal(false); resetPasswordForm(); }}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => { setShowPasswordModal(false); resetPasswordForm(); }}
        >
          <View
            style={[styles.modalSheet, { backgroundColor: colors.surface }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Alterar Senha</Text>

            {passwordSuccess ? (
              /* ── Tela de sucesso ── */
              <View style={styles.successContainer}>
                <View style={styles.successIcon}>
                  <Ionicons name="checkmark-circle" size={56} color="#009639" />
                </View>
                <Text style={{ fontSize: 18, fontWeight: '700', color: colors.foreground, textAlign: 'center', marginBottom: 8 }}>
                  Senha Alterada!
                </Text>
                <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center' }}>
                  Sua senha foi atualizada com sucesso.
                </Text>
              </View>
            ) : (
              /* ── Formulário ── */
              <View style={{ gap: 14 }}>
                {/* Senha atual */}
                <View>
                  <Text style={[styles.inputLabel, { color: colors.foreground }]}>Senha Atual</Text>
                  <View style={[styles.inputWrapper, { borderColor: colors.border, backgroundColor: colors.background }]}>
                    <Ionicons name="lock-closed-outline" size={18} color={colors.muted} style={{ marginRight: 8 }} />
                    <TextInput
                      style={[styles.textInput, { color: colors.foreground, flex: 1 }]}
                      placeholder="Digite sua senha atual"
                      placeholderTextColor={colors.muted}
                      secureTextEntry={!showSenhaAtual}
                      value={passwordForm.senhaAtual}
                      onChangeText={v => { setPasswordForm(f => ({ ...f, senhaAtual: v })); setPasswordError(''); }}
                      autoCapitalize="none"
                      returnKeyType="next"
                    />
                    <TouchableOpacity onPress={() => setShowSenhaAtual(v => !v)} activeOpacity={0.7}>
                      <Ionicons name={showSenhaAtual ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Nova senha */}
                <View>
                  <Text style={[styles.inputLabel, { color: colors.foreground }]}>Nova Senha</Text>
                  <View style={[styles.inputWrapper, { borderColor: colors.border, backgroundColor: colors.background }]}>
                    <Ionicons name="lock-open-outline" size={18} color={colors.muted} style={{ marginRight: 8 }} />
                    <TextInput
                      style={[styles.textInput, { color: colors.foreground, flex: 1 }]}
                      placeholder="Mínimo 8 caracteres"
                      placeholderTextColor={colors.muted}
                      secureTextEntry={!showNovaSenha}
                      value={passwordForm.novaSenha}
                      onChangeText={v => { setPasswordForm(f => ({ ...f, novaSenha: v })); setPasswordError(''); }}
                      autoCapitalize="none"
                      returnKeyType="next"
                    />
                    <TouchableOpacity onPress={() => setShowNovaSenha(v => !v)} activeOpacity={0.7}>
                      <Ionicons name={showNovaSenha ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
                    </TouchableOpacity>
                  </View>
                  <Text style={{ fontSize: 11, color: colors.muted, marginTop: 4 }}>
                    Deve conter: 8+ caracteres, maiúscula, número e caractere especial
                  </Text>
                </View>

                {/* Confirmar nova senha */}
                <View>
                  <Text style={[styles.inputLabel, { color: colors.foreground }]}>Confirmar Nova Senha</Text>
                  <View style={[styles.inputWrapper, {
                    borderColor: passwordForm.confirmarSenha && passwordForm.novaSenha !== passwordForm.confirmarSenha
                      ? '#EF4444' : colors.border,
                    backgroundColor: colors.background,
                  }]}>
                    <Ionicons name="shield-checkmark-outline" size={18} color={colors.muted} style={{ marginRight: 8 }} />
                    <TextInput
                      style={[styles.textInput, { color: colors.foreground, flex: 1 }]}
                      placeholder="Repita a nova senha"
                      placeholderTextColor={colors.muted}
                      secureTextEntry={!showConfirmar}
                      value={passwordForm.confirmarSenha}
                      onChangeText={v => { setPasswordForm(f => ({ ...f, confirmarSenha: v })); setPasswordError(''); }}
                      autoCapitalize="none"
                      returnKeyType="done"
                      onSubmitEditing={handleChangePassword}
                    />
                    <TouchableOpacity onPress={() => setShowConfirmar(v => !v)} activeOpacity={0.7}>
                      <Ionicons name={showConfirmar ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Mensagem de erro */}
                {passwordError ? (
                  <View style={styles.errorBox}>
                    <Ionicons name="alert-circle-outline" size={16} color="#DC2626" style={{ marginRight: 6 }} />
                    <Text style={{ fontSize: 13, color: '#DC2626', flex: 1 }}>{passwordError}</Text>
                  </View>
                ) : null}

                {/* Botões */}
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                  <TouchableOpacity
                    onPress={() => { setShowPasswordModal(false); resetPasswordForm(); }}
                    style={[styles.cancelButton, { flex: 1, borderColor: colors.border }]}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 15, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleChangePassword}
                    disabled={passwordLoading}
                    style={[styles.saveButton, { opacity: passwordLoading ? 0.7 : 1 }]}
                    activeOpacity={0.75}
                  >
                    {passwordLoading ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>Salvar</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </ScreenContainer>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  card: {
    borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1,
  },
  sectionLabel: {
    fontSize: 13, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12,
  },
  profileRow: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 16,
  },
  avatarWrapper: {
    marginRight: 14, position: 'relative',
  },
  avatarCircle: {
    width: 64, height: 64, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  editBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#009639',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'white',
  },
  tipoBadge: {
    backgroundColor: '#DCFCE7', borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 2,
    alignSelf: 'flex-start', marginTop: 4,
  },
  tipoText: { fontSize: 11, fontWeight: '700', color: '#15803D' },
  securityRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 4,
  },
  securityIcon: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  logoutButton: {
    backgroundColor: '#FEE2E2', borderRadius: 12, padding: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#FECACA',
  },
  // Modal compartilhado
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32,
  },
  sheetHandle: {
    width: 40, height: 4, borderRadius: 2,
    alignSelf: 'center', marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 18, fontWeight: '700', textAlign: 'center', marginBottom: 20,
  },
  // Foto de perfil
  previewContainer: { alignItems: 'center', marginBottom: 24 },
  previewImage: { width: 100, height: 100, borderRadius: 50, overflow: 'hidden' },
  previewPlaceholder: { backgroundColor: '#009639', alignItems: 'center', justifyContent: 'center' },
  optionList: { gap: 4, marginBottom: 16 },
  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, paddingHorizontal: 4, borderBottomWidth: 1,
  },
  optionIcon: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  optionLabel: { fontSize: 15, fontWeight: '600' },
  optionSub: { fontSize: 12, marginTop: 2 },
  cancelButton: {
    borderWidth: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center',
  },
  // Alterar senha
  inputLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 12, height: 48,
  },
  textInput: { fontSize: 14, paddingVertical: 0 },
  errorBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FEF2F2', borderRadius: 8,
    padding: 10, borderWidth: 1, borderColor: '#FECACA',
  },
  saveButton: {
    flex: 1, height: 48, borderRadius: 12,
    backgroundColor: '#009639',
    alignItems: 'center', justifyContent: 'center',
  },
  successContainer: {
    alignItems: 'center', paddingVertical: 24,
  },
  successIcon: {
    marginBottom: 16,
  },
});
