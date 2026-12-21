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
import { AppThemeProvider, type ColorMode } from '../src/shared/theme';

type Options = Pick<ComponentProps<typeof SessionProvider>, 'storage'> &
  Pick<ComponentProps<typeof RepositoryProvider>, 'repository'> & {
    /** Tema com que o app abre (spec 010). Padrão: escuro. */
    colorMode?: ColorMode;
  };

export function renderWithProviders(
  ui: ReactElement,
  { repository, colorMode = 'dark', ...session }: Options = {},
) {
  // O tema fica em memória: o Keychain simulado vazaria a escolha para o teste seguinte.
  let storedMode = colorMode;
  const colorModeStorage = {
    load: async () => storedMode,
    save: async (mode: ColorMode) => {
      storedMode = mode;
    },
  };

  function AllProviders({ children }: { children: ReactNode }) {
    return (
      <SafeAreaProvider>
        <AppThemeProvider storage={colorModeStorage}>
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
