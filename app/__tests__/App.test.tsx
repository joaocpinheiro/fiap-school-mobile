/** O app completo, com os providers reais e só os módulos nativos simulados. */
import { render, screen } from '@testing-library/react-native';
import { App } from '../src/app/App';

test('na primeira abertura, mostra a tela de login', async () => {
  await render(<App />);

  expect(await screen.findByLabelText('CPF')).toBeOnTheScreen();
  expect(screen.getByRole('image', { name: 'FIAP School' })).toBeOnTheScreen();
});
