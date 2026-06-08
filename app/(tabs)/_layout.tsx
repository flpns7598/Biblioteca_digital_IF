import { Tabs, Redirect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/use-colors';
import { useAuth } from '@/context/AuthContext';
import { useLibrary } from '@/context/LibraryContext';
import { useResponsive } from '@/hooks/use-responsive';
import { WebSidebar } from '@/components/WebSidebar';
import type { Href } from 'expo-router';

// Layout web: sidebar + conteúdo lado a lado
function WebTabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row' }}>
      <WebSidebar />
      <View style={{ flex: 1 }}>
        {children}
      </View>
    </View>
  );
}

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { reservations } = useLibrary();
  const { isWide } = useResponsive();
  const bottomPadding = Platform.OS === 'web' ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 56 + bottomPadding;

  if (!user) return <Redirect href={'/(auth)/login' as Href} />;
  if (user.tipo === 'administrador') return <Redirect href={'/admin' as Href} />;

  const pendingCount = reservations.filter(r => r.status === 'pendente' || r.status === 'aprovado').length;

  // Na web em tela larga: usar sidebar + ocultar tab bar
  if (Platform.OS === 'web' && isWide) {
    return (
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <WebSidebar />
        <View style={{ flex: 1 }}>
          <Tabs
            screenOptions={{
              tabBarActiveTintColor: '#009639',
              tabBarInactiveTintColor: colors.muted,
              headerShown: false,
              tabBarStyle: { display: 'none' },
            }}
          >
            <Tabs.Screen name="index" options={{ title: 'Início' }} />
            <Tabs.Screen name="notifications" options={{ title: 'Notificações' }} />
            <Tabs.Screen name="my-reservations" options={{ title: 'Reservas' }} />
            <Tabs.Screen name="suggestions" options={{ title: 'Sugestões' }} />
            <Tabs.Screen name="settings" options={{ title: 'Configurações' }} />
          </Tabs>
        </View>
      </View>
    );
  }

  // Mobile ou web em tela estreita: tab bar normal
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#009639',
        tabBarInactiveTintColor: colors.muted,
        headerShown: false,
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Notificações',
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="notifications-outline" size={size} color={color} />
              {pendingCount > 0 && (
                <View style={{
                  position: 'absolute', top: -4, right: -6,
                  backgroundColor: '#EF4444', borderRadius: 8,
                  minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
                }}>
                  <Text style={{ color: 'white', fontSize: 10, fontWeight: '700' }}>{pendingCount}</Text>
                </View>
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="my-reservations"
        options={{
          title: 'Reservas',
          tabBarIcon: ({ color, size }) => <Ionicons name="bookmark-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="suggestions"
        options={{
          title: 'Sugestões',
          tabBarIcon: ({ color, size }) => <Ionicons name="bulb-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Config.',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
