import { act, screen } from '@testing-library/react-native';
import { useColorScheme } from 'react-native';
import * as Reanimated from 'react-native-reanimated';
import { renderWithProviders } from '../../../test/test-utils';
import type { SessionStorage, StoredSession } from '../../shared/session';
import { lightTheme } from '../../shared/theme';
import { SplashOverlay } from './SplashOverlay';

jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return Object.defineProperties(
    {},
    {
      ...Object.getOwnPropertyDescriptors(actual),
      useReducedMotion: { value: jest.fn(() => false) },
    },
  );
});

// O Reanimated 4.8 exporta esta função com o tipo da versão web, sem argumento nem retorno.
const readAnimatedStyle = Reanimated.getAnimatedStyle as unknown as (
  element: ReturnType<typeof screen.getByTestId>,
) => {
  opacity: number;
  transform: [
    { translateX: number },
    { translateY: number },
    { scale: number },
  ];
};

const storageWith = (
  load: () => Promise<StoredSession | null>,
): SessionStorage => ({
  load,
  save: async () => {},
  clear: async () => {},
});
const signedOut = storageWith(async () => null);
const signedIn = storageWith(async () => ({
  guardianId: '1',
  studentRm: 12567,
}));

const hidden = { includeHiddenElements: true };
const logo = () => {
  const { opacity, transform } = readAnimatedStyle(
    screen.getByTestId('splash-logo', hidden),
  );
  return {
    opacity,
    // "+ 0" troca o -0 das contas por 0.
    x: transform[0].translateX + 0,
    y: transform[1].translateY + 0,
    scale: transform[2].scale,
  };
};
const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));

beforeEach(() => {
  jest.useFakeTimers();
  jest.mocked(Reanimated.useReducedMotion).mockReturnValue(false);
});
afterEach(() => jest.useRealTimers());

test('CA-01: enquanto a sessão não é conhecida, o logo espera no meio da tela', async () => {
  await renderWithProviders(<SplashOverlay />, {
    storage: storageWith(() => new Promise(() => {})),
  });
  await advance(3000);

  expect(logo()).toEqual({ opacity: 1, x: 0, y: 0, scale: 1 });
});

test('CA-02: sem sessão, o logo sobe sem mudar de tamanho, e a splash some em até 1 segundo', async () => {
  await renderWithProviders(<SplashOverlay />, { storage: signedOut });

  await advance(930);
  expect(logo().y).toBeLessThan(0);
  expect(logo()).toMatchObject({ x: 0, scale: 1 });

  await advance(100);
  expect(screen.queryByTestId('splash', hidden)).not.toBeOnTheScreen();
});

test('CA-02: com sessão salva, o logo encolhe na direção do cabeçalho', async () => {
  await renderWithProviders(<SplashOverlay />, { storage: signedIn });

  await advance(930);

  expect(logo().x).toBeLessThan(0);
  expect(logo().y).toBeLessThan(0);
  expect(logo().scale).toBeCloseTo(100 / 306);
});

test('CA-03: com "reduzir movimento", o logo não anda: só some suavemente', async () => {
  jest.mocked(Reanimated.useReducedMotion).mockReturnValue(true);
  await renderWithProviders(<SplashOverlay />, { storage: signedIn });

  await advance(820);
  expect(logo()).toMatchObject({ x: 0, y: 0, scale: 1 });
  expect(logo().opacity).toBeGreaterThan(0);
  expect(logo().opacity).toBeLessThan(1);

  await advance(230);
  expect(screen.queryByTestId('splash', hidden)).not.toBeOnTheScreen();
});

test('CA-04: a splash não recebe toques nem aparece para o leitor de tela', async () => {
  await renderWithProviders(<SplashOverlay />, { storage: signedOut });

  expect(screen.queryByTestId('splash')).not.toBeOnTheScreen();
  expect(screen.getByTestId('splash', hidden)).toHaveProp(
    'pointerEvents',
    'none',
  );
});

test('CA-06 (spec 010): no modo claro, o fundo da splash é o claro, como o da splash nativa', async () => {
  jest.mocked(useColorScheme).mockReturnValue('light');
  await renderWithProviders(<SplashOverlay />, {
    storage: storageWith(() => new Promise(() => {})),
  });

  expect(
    screen.getByTestId('splash-background', { includeHiddenElements: true }),
  ).toHaveStyle({
    backgroundColor: lightTheme.colors.background,
  });
});
