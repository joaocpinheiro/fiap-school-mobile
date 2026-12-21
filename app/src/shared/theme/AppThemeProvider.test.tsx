import { useTheme } from '@shopify/restyle';
import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import {
  AppThemeProvider,
  useColorMode,
  useToggleColorMode,
} from './AppThemeProvider';
import type { ColorMode, ColorModeStorage } from './colorModeStorage';
import { darkTheme, lightTheme, type Theme } from './theme';

/** Guarda o tema em memória, como o Keychain guardaria. */
function memoryStorage(initial: ColorMode = 'dark') {
  let stored = initial;
  return {
    load: jest.fn(async () => stored),
    save: jest.fn(async (mode: ColorMode) => {
      stored = mode;
    }),
  } satisfies ColorModeStorage;
}

let toggle: () => void = () => {};

function ShowTheme() {
  const { colors } = useTheme<Theme>();
  toggle = useToggleColorMode();
  return <Text>{`${useColorMode()} ${colors.background}`}</Text>;
}

const renderTheme = (storage: ColorModeStorage = memoryStorage()) =>
  render(
    <AppThemeProvider storage={storage}>
      <ShowTheme />
    </AppThemeProvider>,
  );

test('CA-01: sem escolha guardada, entrega o tema escuro do Figma', async () => {
  await renderTheme();

  expect(
    await screen.findByText(`dark ${darkTheme.colors.background}`),
  ).toBeOnTheScreen();
});

test('CA-09: com o claro guardado, abre no claro', async () => {
  await renderTheme(memoryStorage('light'));

  expect(
    await screen.findByText(`light ${lightTheme.colors.background}`),
  ).toBeOnTheScreen();
});

test('CA-02 e CA-09: alternar troca o tema na hora e guarda a escolha', async () => {
  const storage = memoryStorage();
  await renderTheme(storage);
  await screen.findByText(/^dark/);

  await act(async () => toggle());

  expect(
    screen.getByText(`light ${lightTheme.colors.background}`),
  ).toBeOnTheScreen();
  expect(storage.save).toHaveBeenLastCalledWith('light');

  await act(async () => toggle());

  expect(
    screen.getByText(`dark ${darkTheme.colors.background}`),
  ).toBeOnTheScreen();
  expect(storage.save).toHaveBeenLastCalledWith('dark');
});

test('se o Keychain falhar ao ler, abre no escuro', async () => {
  await renderTheme({
    load: () => Promise.reject(new Error('Keychain indisponível')),
    save: async () => {},
  });

  expect(
    await screen.findByText(`dark ${darkTheme.colors.background}`),
  ).toBeOnTheScreen();
});
