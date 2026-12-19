/**
 * Test harness: render com todos os providers do app.
 * Nos testes de tela/componente, use SEMPRE `renderWithProviders` em vez do `render` puro.
 * Quando o app ganhar providers (sessão, navegação...), eles entram em `AllProviders`.
 */
import type { ReactElement, ReactNode } from 'react';
import { ThemeProvider } from '@shopify/restyle';
import { render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { theme } from '../src/shared/theme';

function AllProviders({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </SafeAreaProvider>
  );
}

export function renderWithProviders(ui: ReactElement) {
  return render(ui, { wrapper: AllProviders });
}

export * from '@testing-library/react-native';
