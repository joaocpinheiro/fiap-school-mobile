import { useColorScheme } from 'react-native';
import { renderWithProviders, screen } from '../../../test/test-utils';
import { darkTheme, lightTheme } from '../theme';
import { DropdownList } from './DropdownList';
import { DropdownTrigger } from './DropdownTrigger';
import { ErrorState } from './ErrorState';

// Spec 010: os componentes base que pintam o próprio fundo seguem o modo do celular.

const colorScheme = jest.mocked(useColorScheme);

function renderBaseComponents() {
  return renderWithProviders(
    <>
      <ErrorState message="Falhou." onRetry={jest.fn()} />
      <DropdownTrigger
        label="17 de março, segunda-feira"
        accessibilityLabel="Dia da agenda"
        open={false}
        onPress={jest.fn()}
        onLayout={jest.fn()}
        marginTop={32}
        inset={24}
        padding={16}
      />
      <DropdownList
        testID="day-list"
        options={[{ key: '1', label: '17 de março, segunda-feira' }]}
        selectedKey="1"
        top={0}
        maxHeight={300}
        inset={24}
        rowPadding={16}
        endPadding={12}
        dismissLabel="Fechar a lista de dias"
        onSelect={jest.fn()}
        onDismiss={jest.fn()}
      />
    </>,
  );
}

test.each([
  ['claro', 'light', lightTheme],
  ['escuro', 'dark', darkTheme],
] as const)(
  'CA-01 e CA-02: no modo %s, o botão, o campo e a lista usam as cores dele',
  async (_name, scheme, { colors }) => {
    colorScheme.mockReturnValue(scheme);
    await renderBaseComponents();

    expect(screen.getByRole('button', { name: 'TENTAR DE NOVO' })).toHaveStyle({
      backgroundColor: colors.primary,
    });
    expect(screen.getByRole('button', { name: 'Dia da agenda' })).toHaveStyle({
      backgroundColor: colors.surface,
    });
    expect(screen.getByTestId('day-list')).toHaveStyle({
      backgroundColor: colors.surface,
    });
  },
);
