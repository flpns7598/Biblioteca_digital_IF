import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ScrollView } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/use-colors';
import { useAuth } from '@/context/AuthContext';

interface NavItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  href: string;
  adminOnly?: boolean;
}

const USER_NAV: NavItem[] = [
  { label: 'Início', icon: 'home-outline', href: '/(tabs)/' },
  { label: 'Minhas Reservas', icon: 'bookmark-outline', href: '/(tabs)/my-reservations' },
  { label: 'Notificações', icon: 'notifications-outline', href: '/(tabs)/notifications' },
  { label: 'Sugestões', icon: 'bulb-outline', href: '/(tabs)/suggestions' },
  { label: 'Configurações', icon: 'settings-outline', href: '/(tabs)/settings' },
];

const ADMIN_NAV: NavItem[] = [
  { label: 'Painel Admin', icon: 'grid-outline', href: '/admin/' },
  { label: 'Cadastrar Livro', icon: 'add-circle-outline', href: '/admin/cadastrar-livro' },
  { label: 'Gerenciar Livros', icon: 'library-outline', href: '/admin/gerenciar-livros' },
  { label: 'Cadastrar Usuário', icon: 'person-add-outline', href: '/admin/cadastrar-usuario' },
  { label: 'Gerenciar Usuários', icon: 'people-outline', href: '/admin/gerenciar-usuarios' },
  { label: 'Empréstimos', icon: 'swap-horizontal-outline', href: '/admin/gerenciar-emprestimos' },
];

export function WebSidebar() {
  const colors = useColors();
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const isAdmin = user.tipo === 'administrador';
  const navItems = isAdmin ? ADMIN_NAV : USER_NAV;

  const isActive = (href: string) => {
    if (href === '/(tabs)/') return pathname === '/' || pathname === '/index' || pathname === '/(tabs)/';
    return pathname.includes(href.replace('/(tabs)', '').replace('/admin', ''));
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login' as Href);
  };

  return (
    <View style={[styles.sidebar, { backgroundColor: colors.surface, borderRightColor: colors.border }]}>
      {/* Logo / Header */}
      <View style={[styles.logoArea, { borderBottomColor: colors.border }]}>
        <View style={styles.logoIcon}>
          <Ionicons name="library" size={24} color="white" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.foreground, fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
            Biblioteca Digital
          </Text>
          <Text style={{ color: colors.muted, fontSize: 11 }} numberOfLines={1}>
            IFTO — Paraíso do Tocantins
          </Text>
        </View>
      </View>

      {/* Perfil do usuário */}
      <View style={[styles.profileArea, { borderBottomColor: colors.border }]}>
        <View style={styles.avatarCircle}>
          {user.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatarImg} />
          ) : (
            <Text style={styles.avatarText}>
              {(user.nome ?? user.matricula).charAt(0).toUpperCase()}
            </Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.foreground, fontWeight: '600', fontSize: 13 }} numberOfLines={1}>
            {user.nome ?? user.matricula}
          </Text>
          <Text style={{ color: colors.muted, fontSize: 11 }} numberOfLines={1}>
            {isAdmin ? 'Administrador' : `Matrícula: ${user.matricula}`}
          </Text>
        </View>
      </View>

      {/* Navegação */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={styles.navSection}>
          <Text style={[styles.navSectionLabel, { color: colors.muted }]}>
            {isAdmin ? 'GERENCIAMENTO' : 'MENU'}
          </Text>
          {navItems.map(item => {
            const active = isActive(item.href);
            return (
              <TouchableOpacity
                key={item.href}
                onPress={() => router.push(item.href as Href)}
                style={[
                  styles.navItem,
                  active && { backgroundColor: '#E6F4EC' },
                ]}
                activeOpacity={0.75}
              >
                <Ionicons
                  name={active
                    ? (item.icon.replace('-outline', '') as keyof typeof Ionicons.glyphMap)
                    : item.icon}
                  size={20}
                  color={active ? '#009639' : colors.muted}
                />
                <Text style={[
                  styles.navLabel,
                  { color: active ? '#009639' : colors.foreground },
                  active && { fontWeight: '700' },
                ]}>
                  {item.label}
                </Text>
                {active && (
                  <View style={styles.activeIndicator} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Se admin, link para área do usuário */}
        {isAdmin && (
          <View style={[styles.navSection, { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }]}>
            <Text style={[styles.navSectionLabel, { color: colors.muted }]}>USUÁRIO</Text>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/' as Href)}
              style={styles.navItem}
              activeOpacity={0.75}
            >
              <Ionicons name="home-outline" size={20} color={colors.muted} />
              <Text style={[styles.navLabel, { color: colors.foreground }]}>Área do Aluno</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Botão sair */}
      <TouchableOpacity
        onPress={handleLogout}
        style={[styles.logoutBtn, { borderTopColor: colors.border }]}
        activeOpacity={0.75}
      >
        <Ionicons name="log-out-outline" size={20} color="#EF4444" />
        <Text style={styles.logoutText}>Sair da Conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 240,
    height: '100%' as any,
    borderRightWidth: 1,
    flexDirection: 'column',
  },
  logoArea: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    gap: 10,
  },
  logoIcon: {
    width: 36, height: 36, borderRadius: 8,
    backgroundColor: '#009639',
    alignItems: 'center', justifyContent: 'center',
  },
  profileArea: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    gap: 10,
  },
  avatarCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#009639',
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: {
    width: 36, height: 36, borderRadius: 18,
  },
  avatarText: {
    color: 'white', fontSize: 16, fontWeight: '700',
  },
  navSection: {
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 8,
  },
  navSectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
    paddingHorizontal: 8,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 2,
    position: 'relative',
  },
  navLabel: {
    fontSize: 14,
    marginLeft: 10,
    flex: 1,
  },
  activeIndicator: {
    width: 4, height: 4, borderRadius: 2,
    backgroundColor: '#009639',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    gap: 10,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '600',
  },
});
