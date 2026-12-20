import { renderWithProviders, screen } from '../../../test/test-utils';
import { DropdownTrigger } from './DropdownTrigger';

// Com fonte grande em tela estreita, o texto do dia ou do ano quebra em duas linhas.
test('o texto tem folga embaixo e não passa por baixo da seta', async () => {
  await renderWithProviders(
    <DropdownTrigger
      label="17 de março, segunda-feira"
      accessibilityLabel="Dia da agenda"
      open={false}
      onPress={jest.fn()}
      onLayout={jest.fn()}
      marginTop={32}
      inset={24}
      padding={16}
    />,
  );

  expect(screen.getByRole('button', { name: 'Dia da agenda' })).toHaveStyle({
    minHeight: 45,
    paddingBottom: 8,
  });
  // A seta tem 14 de largura. Com 8 de espaço, o texto para 22 antes da margem.
  expect(screen.getByText('17 de março, segunda-feira')).toHaveStyle({
    marginRight: 22,
  });
});
