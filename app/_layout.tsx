import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import '../global.css';
import { ThemeProvider } from '@/lib/theme-provider';
import { AuthProvider } from '@/context/AuthContext';
import { LibraryProvider } from '@/context/LibraryContext';
import { NotificationProvider } from '@/context/NotificationContext';
import type { Href } from 'expo-router';

// ─── Hook para deep link via notificação ─────────────────────────────────────
function useNotificationObserver() {
  useEffect(() => {
    // Notificações não estão disponíveis na plataforma web
    if (Platform.OS === 'web') return;

    // Notificação que abriu o app (cold start)
    const lastResponse = Notifications.getLastNotificationResponse();
    if (lastResponse?.notification.request.content.data?.url) {
      const url = lastResponse.notification.request.content.data.url as string;
      router.push(url as Href);
    }

    // Notificação tocada com app em background/foreground
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const url = response.notification.request.content.data?.url as string | undefined;
      if (url) {
        router.push(url as Href);
      }
    });

    return () => subscription.remove();
  }, []);
}

export default function RootLayout() {
  useNotificationObserver();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AuthProvider>
          <LibraryProvider>
            <NotificationProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="admin" />
                <Stack.Screen name="book/[id]" options={{ presentation: 'card' }} />
              </Stack>
              <StatusBar style="auto" />
            </NotificationProvider>
          </LibraryProvider>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
