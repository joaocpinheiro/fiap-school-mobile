import { AccessibilityInfo, Platform } from 'react-native';
import { renderWithProviders, screen } from '../../../test/test-utils';
import { ErrorMessage } from './ErrorMessage';

// O preset do React Native já troca esta função por uma simulada, que guarda as chamadas.
const announce = jest.mocked(
  AccessibilityInfo.announceForAccessibilityWithOptions,
);

beforeEach(() => announce.mockClear());
afterEach(() => jest.restoreAllMocks());

test.each(['ios', 'android'] as const)(
  'CA-08: no %s, o leitor de tela anuncia a mensagem uma vez',
  async os => {
    jest.replaceProperty(Platform, 'OS', os);

    await renderWithProviders(<ErrorMessage>Não deu certo.</ErrorMessage>);

    expect(screen.getByRole('alert')).toHaveTextContent('Não deu certo.');
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith('Não deu certo.', { queue: true });
  },
);
