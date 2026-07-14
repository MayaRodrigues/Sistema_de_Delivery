import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Suspense } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthBootstrap } from '@/components/AuthBootstrap';
import { ConfirmDialogHost, TelaSplash, ToastHost } from '@/components/ui';
import { APP_CONFIG } from '@/constants/app';
import { initializeDatabase } from '@/database';
import { theme } from '@/theme';

/**
 * Layout raiz — providers globais, na ordem em que dependem uns dos outros:
 *
 * GestureHandler → SafeArea → Paper (tema) → SQLite (banco pronto e migrado)
 * → AuthBootstrap (sessão restaurada) → Stack (navegação)
 *
 * Nenhuma tela renderiza antes de o banco estar migrado E a sessão conhecida.
 */
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider theme={theme}>
          <StatusBar style="light" />

          <Suspense fallback={<TelaSplash />}>
            <SQLiteProvider
              databaseName={APP_CONFIG.databaseName}
              onInit={initializeDatabase}
              useSuspense
            >
              <AuthBootstrap>
                {/* headerShown=false: cada grupo define o próprio header. */}
                <Stack screenOptions={{ headerShown: false }} />
              </AuthBootstrap>

              {/* Hosts globais: montados uma única vez, acionados de qualquer
                  tela pelo uiStore. Ficam FORA do AuthBootstrap para que um
                  toast de erro apareça mesmo durante a restauração da sessão. */}
              <ToastHost />
              <ConfirmDialogHost />
            </SQLiteProvider>
          </Suspense>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
