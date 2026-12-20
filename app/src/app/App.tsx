import { ThemeProvider } from '@shopify/restyle';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RepositoryProvider } from '../shared/data';
import { SessionProvider } from '../shared/session';
import { theme } from '../shared/theme';
import { ErrorBoundary } from './ErrorBoundary';
import { RootNavigator } from './navigation/RootNavigator';
import { SplashOverlay } from './splash/SplashOverlay';

export function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider theme={theme}>
        {/* O app só tem tema escuro (Figma), então os ícones da barra de status são sempre claros. */}
        <StatusBar barStyle="light-content" />
        <ErrorBoundary>
          <RepositoryProvider>
            <SessionProvider>
              <RootNavigator />
              {/* Por cima de tudo: a tela já carrega embaixo enquanto o logo se move. */}
              <SplashOverlay />
            </SessionProvider>
          </RepositoryProvider>
        </ErrorBoundary>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
