import { Redirect } from 'expo-router';
import type { Href } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5' }}>
        <ActivityIndicator size="large" color="#009639" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href={'/(auth)/login' as Href} />;
  }

  if (user.tipo === 'administrador') {
    return <Redirect href={'/admin' as Href} />;
  }

  return <Redirect href={'/(tabs)' as Href} />;
}
