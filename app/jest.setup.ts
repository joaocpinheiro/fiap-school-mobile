/**
 * Configuração global dos testes: roda antes de cada arquivo de teste.
 * Aqui ficam os mocks de módulos NATIVOS, que não existem no ambiente do Jest.
 * Regra: toda lib nativa nova ganha seu mock aqui (de preferência o mock oficial da própria lib).
 */
import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';
import { setUpTests } from 'react-native-reanimated';

jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);

// O Keychain não traz mock oficial. Este guarda os valores em memória, por serviço.
jest.mock('react-native-keychain', () => {
  const items = new Map<string, { username: string; password: string }>();
  return {
    ACCESSIBLE: {
      WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
    },
    setGenericPassword: jest.fn(
      async (
        username: string,
        password: string,
        { service }: { service: string },
      ) => {
        items.set(service, { username, password });
        return { service, storage: 'memory' };
      },
    ),
    getGenericPassword: jest.fn(
      async ({ service }: { service: string }) => items.get(service) ?? false,
    ),
    resetGenericPassword: jest.fn(async ({ service }: { service: string }) =>
      items.delete(service),
    ),
  };
});

// Settings (NSUserDefaults) só existe no iOS. Este guarda os valores em memória.
jest.mock('react-native/Libraries/Settings/Settings', () => {
  const values: Record<string, unknown> = {};
  return {
    __esModule: true,
    default: {
      get: (key: string) => values[key],
      set: (settings: Record<string, unknown>) =>
        Object.assign(values, settings),
    },
  };
});

// Modo claro ou escuro do celular (spec 010). Sem valor, o app usa o escuro. Para o claro:
// jest.mocked(useColorScheme).mockReturnValue('light').
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(),
}));
beforeEach(() =>
  jest.mocked(require('react-native').useColorScheme).mockReset(),
);

// Suporte oficial do Reanimated ao Jest (animações rodam com relógio simulado).
setUpTests();
