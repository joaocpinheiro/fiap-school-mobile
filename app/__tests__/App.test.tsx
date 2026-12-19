/** Spec 001 (fundação): o app abre com o tema aplicado. */
import { render, screen } from '@testing-library/react-native';
import { App } from '../src/app/App';
import { fonts, theme } from '../src/shared/theme';

test('CA-01: o app abre e mostra o nome com a fonte e a cor do tema', async () => {
  // `App` já inclui os providers, por isso aqui usamos o `render` puro.
  await render(<App />);

  expect(screen.getByRole('header', { name: 'FIAP School' })).toHaveStyle({
    fontFamily: fonts.bold,
    color: theme.colors.primary,
  });
});
