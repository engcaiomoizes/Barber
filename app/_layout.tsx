import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import '../global.css';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ActivityIndicator, View } from 'react-native';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <LayoutContent />
      </AuthProvider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

function LayoutContent() {
  const { user, isAdmin, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Se o contexto ainda estiver carregando Firebase ou SecureStore, não redireciona
    if (loading) return;

    const inAuthGroup = segments[0] === "login" || segments[0] === "register";
    const inTabsGroup = segments[0] === "(tabs)";

    // Se ninguém está logado e tenta entrar em rotas protegidas
    if (!user && !isAdmin && inTabsGroup) {
      router.replace("/login");
    } else if ((user || isAdmin) && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [user, isAdmin, loading, segments]);

  // Enquanto o AuthContext resolve quem é o usuário, mostramos o loading
  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-zinc-50">
        <ActivityIndicator size="large" color="#d97706" />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      <Stack.Screen name="scheduling/services" options={{ headerShown: false }} />
      <Stack.Screen name="scheduling/barber-select" options={{ headerShown: false }} />
      <Stack.Screen name="scheduling/date-select" options={{ headerShown: false }} />
      <Stack.Screen name="scheduling/schedules" options={{ headerShown: false }} />
      <Stack.Screen name="professionals/new-professional" options={{ headerShown: false }} />
      <Stack.Screen name="professionals/professionals" options={{ headerShown: false }} />
      <Stack.Screen name="professionals/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="services/new-service" options={{ headerShown: false }} />
      <Stack.Screen name="services/services" options={{ headerShown: false }} />
      <Stack.Screen name="services/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="admin/schedules/[id]" options={{ headerShown: false }} />
    </Stack>
  );
}
