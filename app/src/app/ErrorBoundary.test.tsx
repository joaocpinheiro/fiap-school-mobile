import { render, screen, userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { App } from './App';

let mockBroken = true;
const mockScreen = () => {
  if (mockBroken) {
    throw new Error('detalhe técnico');
  }
  return <Text>tela recuperada</Text>;
};

jest.mock('./navigation/RootNavigator', () => ({
  RootNavigator: () => mockScreen(),
}));

beforeEach(() => {
  mockBroken = true;
  // O React avisa no console de todo erro capturado: aqui ele é esperado.
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

test('CA-07: uma tela que falha vira uma mensagem, sem detalhes técnicos', async () => {
  await render(<App />);

  expect(
    screen.getByText('Algo deu errado. Pode tentar novamente?'),
  ).toBeOnTheScreen();
  expect(screen.queryByText(/detalhe técnico/)).not.toBeOnTheScreen();
});

test('CA-07: TENTAR DE NOVO recomeça o app', async () => {
  const user = userEvent.setup();
  await render(<App />);

  mockBroken = false;
  await user.press(screen.getByRole('button', { name: 'TENTAR DE NOVO' }));

  expect(await screen.findByText('tela recuperada')).toBeOnTheScreen();
  expect(
    screen.queryByRole('button', { name: 'TENTAR DE NOVO' }),
  ).not.toBeOnTheScreen();
});

test('CA-07: se a falha continuar, a mensagem volta', async () => {
  const user = userEvent.setup();
  await render(<App />);

  await user.press(screen.getByRole('button', { name: 'TENTAR DE NOVO' }));

  expect(
    await screen.findByRole('button', { name: 'TENTAR DE NOVO' }),
  ).toBeOnTheScreen();
});
