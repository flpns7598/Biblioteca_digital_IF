import { Stack, router } from 'expo-router';
import { useEffect } from 'react';
import { View, Platform } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { useResponsive } from '@/hooks/use-responsive';
import { WebSidebar } from '@/components/WebSidebar';
import type { Href } from 'expo-router';

export default function AdminLayout() {
  const { user, isAdmin, isLoading } = useAuth();
  const { isWide } = useResponsive();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/(auth)/login' as Href);
    } else if (!isAdmin()) {
      router.replace('/(tabs)' as Href);
    }
  }, [user, isLoading]);

  if (isLoading || !user || !isAdmin()) return null;

  const stackScreens = (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="cadastrar-livro" />
      <Stack.Screen name="gerenciar-livros" />
      <Stack.Screen name="editar-livro/[id]" />
      <Stack.Screen name="cadastrar-usuario" />
      <Stack.Screen name="gerenciar-usuarios" />
      <Stack.Screen name="editar-usuario/[id]" />
      <Stack.Screen name="gerenciar-emprestimos" />
    </Stack>
  );

  // Web em tela larga: sidebar + conteúdo
  if (Platform.OS === 'web' && isWide) {
    return (
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <WebSidebar />
        <View style={{ flex: 1 }}>
          {stackScreens}
        </View>
      </View>
    );
  }

  // Mobile ou web estreita: stack normal
  return stackScreens;
}
