import { ThemeProvider } from '@shopify/restyle';
import { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme } from './theme';

export type ColorMode = 'light' | 'dark';

const ColorModeContext = createContext<ColorMode>('dark');

/**
 * Entrega ao Restyle o tema do modo em uso. Segue o modo do celular e troca junto quando ele muda.
 * Sem modo informado, vale o escuro do Figma.
 */
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const mode: ColorMode = useColorScheme() === 'light' ? 'light' : 'dark';

  return (
    <ColorModeContext.Provider value={mode}>
      <ThemeProvider theme={mode === 'light' ? lightTheme : darkTheme}>
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

/** O modo em uso, para o que não lê cor do tema: a barra de status e a navegação. */
export function useColorMode() {
  return useContext(ColorModeContext);
}
