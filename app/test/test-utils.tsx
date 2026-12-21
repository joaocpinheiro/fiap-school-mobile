/**
 * Test harness: render com todos os providers do app.
 * Nos testes de tela/componente, use SEMPRE `renderWithProviders` em vez do `render` puro.
 * Provider novo no app entra também em `AllProviders`.
 */
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RepositoryProvider } from '../src/shared/data';
import { SessionProvider } from '../src/shared/session';
import { AppThemeProvider } from '../src/shared/theme';

type Options = Pick<ComponentProps<typeof SessionProvider>, 'storage'> &
  Pick<ComponentProps<typeof RepositoryProvider>, 'repository'>;

export function renderWithProviders(
  ui: ReactElement,
  { repository, ...session }: Options = {},
) {
  function AllProviders({ children }: { children: ReactNode }) {
    return (
      <SafeAreaProvider>
        <AppThemeProvider>
          <RepositoryProvider repository={repository}>
            <SessionProvider {...session}>{children}</SessionProvider>
          </RepositoryProvider>
        </AppThemeProvider>
      </SafeAreaProvider>
    );
  }

  return render(ui, { wrapper: AllProviders });
}

export * from '@testing-library/react-native';
