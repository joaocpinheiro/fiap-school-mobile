import { useTheme } from '@shopify/restyle';
import { render, screen } from '@testing-library/react-native';
import { Text, useColorScheme } from 'react-native';
import { AppThemeProvider, useColorMode } from './AppThemeProvider';
import { darkTheme, lightTheme, type Theme } from './theme';

// O jest.setup.ts troca o useColorScheme por uma simulação.
const colorScheme = jest.mocked(useColorScheme);

function ShowTheme() {
  const { colors } = useTheme<Theme>();
  return <Text>{`${useColorMode()} ${colors.background}`}</Text>;
}

const renderTheme = () =>
  render(
    <AppThemeProvider>
      <ShowTheme />
    </AppThemeProvider>,
  );

test('CA-02: com o celular no modo claro, entrega o tema claro', async () => {
  colorScheme.mockReturnValue('light');
  await renderTheme();

  expect(
    screen.getByText(`light ${lightTheme.colors.background}`),
  ).toBeOnTheScreen();
});

test('CA-01: com o celular no modo escuro, entrega o tema escuro', async () => {
  colorScheme.mockReturnValue('dark');
  await renderTheme();

  expect(
    screen.getByText(`dark ${darkTheme.colors.background}`),
  ).toBeOnTheScreen();
});

test('CA-01: sem modo informado pelo celular, vale o escuro do Figma', async () => {
  colorScheme.mockReturnValue(null);
  await renderTheme();

  expect(
    screen.getByText(`dark ${darkTheme.colors.background}`),
  ).toBeOnTheScreen();
});

test('CA-03: quando o celular troca de modo, o tema troca junto', async () => {
  colorScheme.mockReturnValue('dark');
  const { rerender } = await renderTheme();

  colorScheme.mockReturnValue('light');
  await rerender(
    <AppThemeProvider>
      <ShowTheme />
    </AppThemeProvider>,
  );

  expect(
    screen.getByText(`light ${lightTheme.colors.background}`),
  ).toBeOnTheScreen();
});
