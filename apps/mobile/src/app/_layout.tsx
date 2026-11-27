import { useEffect } from 'react';
import { LogBox, View } from 'react-native';
import { applyColorScheme } from '@viral-places/design-tokens';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import * as SystemUI from 'expo-system-ui';
import { useFonts, InterTight_700Bold } from '@expo-google-fonts/inter-tight';
import { colors } from '@/theme';
import { queryClient } from '@/lib/query-client';
import { useLibraryStore } from '@/features/library/store';
import { usePreferences } from '@/features/preferences/store';
import { useVisitsStore } from '@/features/visits/store';
import { useApplyUpdatesOnLaunch } from '@/lib/ota';
import { ErrorBoundary } from '@/components/error-boundary';
import { installGlobalErrorHandler, track } from '@/lib/telemetry';

installGlobalErrorHandler();

/**
 * Kök layout: sağlayıcılar + native stack. Tab'lar, stack detaylar ve formSheet modaller (§7.1).
 * Hidrasyon tamamlanmadan karar verilmez (kalıcı misafir verisi yanlış ekran flaşı yapmasın).
 */
// Yalnız geliştirme: Expo Router link önizleme native bileşeninin bilinen, zararsız uyarısı (üretimde görünmez).
// expo-router'ın native link preview görünümleri Expo Go'da kayıtlı değil: geliştirme uyarısı ekranı kapatıyordu.
LogBox.ignoreLogs([/view config/i, /ExpoRouterNativeLinkPreview/]);

export default function RootLayout() {
  const libraryHydrated = useLibraryStore((s) => s.hydrated);
  const prefsHydrated = usePreferences((s) => s.hydrated);
  const visitsHydrated = useVisitsStore((s) => s.hydrated);
  const [fontsLoaded] = useFonts({ InterTight_700Bold });
  useApplyUpdatesOnLaunch();
  // Gece baskısı (ADR-021): uygulama her zaman koyu; harita, kartlar ve sayfalar tek görsel dil. Palet render'dan ÖNCE uygulanır.
  const scheme = 'dark' as const;
  applyColorScheme(scheme);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [scheme]);
  useEffect(() => { track('app.open'); }, []);

  if (!libraryHydrated || !prefsHydrated || !visitsHydrated || !fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  return (
    <GestureHandlerRootView key={scheme} style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
          <ErrorBoundary where="root">
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" options={{ gestureEnabled: false, animation: 'fade' }} />
            <Stack.Screen name="places/[id]" />
            <Stack.Screen name="creators/[id]" />
            <Stack.Screen name="collections/[id]" />
            <Stack.Screen name="plans/[id]" />
            <Stack.Screen name="visits/[status]" />
            <Stack.Screen name="settings/privacy" />
            <Stack.Screen
              name="save-to-collection"
              options={{ presentation: 'formSheet', sheetGrabberVisible: true, sheetAllowedDetents: [0.55, 0.95], contentStyle: { backgroundColor: colors.background } }}
            />
            <Stack.Screen
              name="city-picker"
              options={{ presentation: 'formSheet', sheetGrabberVisible: true, sheetAllowedDetents: [0.5, 0.9], contentStyle: { backgroundColor: colors.background } }}
            />
            <Stack.Screen
              name="add-to-plan"
              options={{ presentation: 'formSheet', sheetGrabberVisible: true, sheetAllowedDetents: [0.6, 0.95], contentStyle: { backgroundColor: colors.background } }}
            />
          </Stack>
          </ErrorBoundary>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
