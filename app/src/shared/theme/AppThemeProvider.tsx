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
import {
  keychainColorModeStorage,
  type ColorMode,
  type ColorModeStorage,
} from './colorModeStorage';
import { darkTheme, lightTheme } from './theme';

type ThemeContextValue = {
  mode: ColorMode;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'dark',
  toggle: () => {},
});

type Props = {
  children: ReactNode;
  /** Onde a escolha fica guardada. Os testes trocam por uma em memória. */
  storage?: ColorModeStorage;
};

/**
 * Entrega ao Restyle o tema em uso: o escuro do Figma, ou o claro, se a pessoa o escolheu no ícone
 * do cabeçalho. O modo do celular não muda o app.
 *
 * Nada aparece até a escolha guardada ser lida (alguns milissegundos, com a splash nativa ainda na
 * tela): assim o app não abre num tema e troca para o outro.
 */
export function AppThemeProvider({
  children,
  storage = keychainColorModeStorage,
}: Props) {
  const [mode, setMode] = useState<ColorMode | null>(null);

  useEffect(() => {
    let active = true;
    storage.load().then(
      loaded => active && setMode(loaded),
      () => active && setMode('dark'),
    );
    return () => {
      active = false;
    };
  }, [storage]);

  const toggle = useCallback(() => {
    const next = mode === 'light' ? 'dark' : 'light';
    setMode(next);
    // Se não der para guardar, a escolha vale até fechar o app.
    storage.save(next).catch(() => {});
  }, [mode, storage]);

  const value = useMemo(
    () => ({ mode: mode ?? 'dark', toggle }),
    [mode, toggle],
  );

  if (mode === null) {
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

/** O tema em uso, para o que não lê cor do tema: a barra de status, a navegação e o ícone. */
export function useColorMode() {
  return useContext(ThemeContext).mode;
}

/** Troca do escuro para o claro e vice-versa, e guarda a escolha. */
export function useToggleColorMode() {
  return useContext(ThemeContext).toggle;
}
