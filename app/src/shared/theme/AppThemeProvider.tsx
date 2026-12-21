import { ThemeProvider } from '@shopify/restyle';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme } from './theme';
import {
  keychainThemePreferenceStorage,
  type ThemePreference,
  type ThemePreferenceStorage,
} from './themePreferenceStorage';

export type ColorMode = 'light' | 'dark';

type ThemeContextValue = {
  preference: ThemePreference;
  mode: ColorMode;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  preference: 'system',
  mode: 'dark',
  setPreference: () => {},
});

type Props = {
  children: ReactNode;
  /** Onde a escolha fica guardada. Os testes trocam por uma em memória. */
  storage?: ThemePreferenceStorage;
};

/**
 * Entrega ao Restyle o tema em uso: o escolhido no app ou, no "Padrão do celular", o modo do
 * celular, que troca junto quando ele muda. Sem modo informado, vale o escuro do Figma.
 *
 * Nada aparece até a escolha guardada ser lida (alguns milissegundos, com a splash nativa ainda na
 * tela): assim a abertura não começa num tema e troca para o outro.
 */
export function AppThemeProvider({
  children,
  storage = keychainThemePreferenceStorage,
}: Props) {
  const systemScheme = useColorScheme();
  const [preference, setStoredPreference] = useState<ThemePreference | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    storage.load().then(
      loaded => active && setStoredPreference(loaded),
      () => active && setStoredPreference('system'),
    );
    return () => {
      active = false;
    };
  }, [storage]);

  const setPreference = useCallback(
    (next: ThemePreference) => {
      setStoredPreference(next);
      // Se não der para guardar, a escolha vale até fechar o app.
      storage.save(next).catch(() => {});
    },
    [storage],
  );

  const chosen = preference ?? 'system';
  const mode: ColorMode =
    chosen === 'system'
      ? systemScheme === 'light'
        ? 'light'
        : 'dark'
      : chosen;
  const value = useMemo(
    () => ({ preference: chosen, mode, setPreference }),
    [chosen, mode, setPreference],
  );

  if (preference === null) {
    return null;
  }

  return (
    <ThemeContext.Provider value={value}>
      <ThemeProvider theme={mode === 'light' ? lightTheme : darkTheme}>
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}

/** O modo em uso, para o que não lê cor do tema: a barra de status e a navegação. */
export function useColorMode() {
  return useContext(ThemeContext).mode;
}

/** A escolha do tema no app ("Claro", "Escuro" ou "Padrão do celular") e como trocá-la. */
export function useThemePreference() {
  const { preference, setPreference } = useContext(ThemeContext);
  return { preference, setPreference };
}
