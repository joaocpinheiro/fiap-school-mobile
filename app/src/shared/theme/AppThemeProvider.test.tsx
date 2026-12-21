import { useTheme } from '@shopify/restyle';
import { act, render, screen } from '@testing-library/react-native';
import { Text, useColorScheme } from 'react-native';
import {
  AppThemeProvider,
  useColorMode,
  useThemePreference,
} from './AppThemeProvider';
import { darkTheme, lightTheme, type Theme } from './theme';
import type {
  ThemePreference,
  ThemePreferenceStorage,
} from './themePreferenceStorage';

// O jest.setup.ts troca o useColorScheme por uma simulação.
const colorScheme = jest.mocked(useColorScheme);

/** Guarda a escolha em memória, como o Keychain guardaria. */
function memoryStorage(initial: ThemePreference = 'system') {
  let stored = initial;
  return {
    load: jest.fn(async () => stored),
    save: jest.fn(async (preference: ThemePreference) => {
      stored = preference;
    }),
  } satisfies ThemePreferenceStorage;
}

let choose: (preference: ThemePreference) => void = () => {};

function ShowTheme() {
  const { colors } = useTheme<Theme>();
  const { preference, setPreference } = useThemePreference();
  choose = setPreference;
  return <Text>{`${preference} ${useColorMode()} ${colors.background}`}</Text>;
}

const renderTheme = (storage: ThemePreferenceStorage = memoryStorage()) =>
  render(
    <AppThemeProvider storage={storage}>
      <ShowTheme />
    </AppThemeProvider>,
  );

test('CA-02: com o celular no modo claro, entrega o tema claro', async () => {
  colorScheme.mockReturnValue('light');
  await renderTheme();

  expect(
    await screen.findByText(`system light ${lightTheme.colors.background}`),
  ).toBeOnTheScreen();
});

test('CA-01: com o celular no modo escuro, entrega o tema escuro', async () => {
  colorScheme.mockReturnValue('dark');
  await renderTheme();

  expect(
    await screen.findByText(`system dark ${darkTheme.colors.background}`),
  ).toBeOnTheScreen();
});

test('CA-01: sem modo informado pelo celular, vale o escuro do Figma', async () => {
  colorScheme.mockReturnValue(null);
  await renderTheme();

  expect(
    await screen.findByText(`system dark ${darkTheme.colors.background}`),
  ).toBeOnTheScreen();
});

test('CA-03: quando o celular troca de modo, o tema troca junto', async () => {
  colorScheme.mockReturnValue('dark');
  const storage = memoryStorage();
  const { rerender } = await renderTheme(storage);
  await screen.findByText(/^system dark/);

  colorScheme.mockReturnValue('light');
  await rerender(
    <AppThemeProvider storage={storage}>
      <ShowTheme />
    </AppThemeProvider>,
  );

  expect(
    screen.getByText(`system light ${lightTheme.colors.background}`),
  ).toBeOnTheScreen();
});

test('CA-09: a escolha guardada vale mais que o modo do celular', async () => {
  colorScheme.mockReturnValue('dark');
  await renderTheme(memoryStorage('light'));

  expect(
    await screen.findByText(`light light ${lightTheme.colors.background}`),
  ).toBeOnTheScreen();
});

test('CA-09: escolher um tema muda na hora e guarda a escolha', async () => {
  colorScheme.mockReturnValue('light');
  const storage = memoryStorage();
  await renderTheme(storage);
  await screen.findByText(/^system light/);

  await act(async () => choose('dark'));

  expect(
    screen.getByText(`dark dark ${darkTheme.colors.background}`),
  ).toBeOnTheScreen();
  expect(storage.save).toHaveBeenCalledWith('dark');
});

test('se o Keychain falhar ao ler, segue o modo do celular', async () => {
  colorScheme.mockReturnValue('light');
  await renderTheme({
    load: () => Promise.reject(new Error('Keychain indisponível')),
    save: async () => {},
  });

  expect(
    await screen.findByText(`system light ${lightTheme.colors.background}`),
  ).toBeOnTheScreen();
});
