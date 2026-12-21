import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RepositoryProvider } from '../shared/data';
import { SessionProvider } from '../shared/session';
import { AppThemeProvider, useColorMode } from '../shared/theme';
import { ErrorBoundary } from './ErrorBoundary';
import { RootNavigator } from './navigation/RootNavigator';
import { SplashOverlay } from './splash/SplashOverlay';

/** Ícones da barra de status claros no tema escuro e escuros no claro. */
function AppStatusBar() {
  const mode = useColorMode();
  return (
    <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
  );
}

export function App() {
  return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <AppStatusBar />
        <ErrorBoundary>
          <RepositoryProvider>
            <SessionProvider>
              <RootNavigator />
              {/* Por cima de tudo: a tela já carrega embaixo enquanto o logo se move. */}
              <SplashOverlay />
            </SessionProvider>
          </RepositoryProvider>
        </ErrorBoundary>
      </AppThemeProvider>
    </SafeAreaProvider>
  );
}
