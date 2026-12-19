import { AccessibilityInfo, Platform } from 'react-native';
import { renderWithProviders, screen } from '../../../test/test-utils';
import { ErrorMessage } from './ErrorMessage';

// O preset do React Native já troca esta função por uma simulada, que guarda as chamadas.
const announce = jest.mocked(
  AccessibilityInfo.announceForAccessibilityWithOptions,
);

beforeEach(() => announce.mockClear());
afterEach(() => jest.restoreAllMocks());

test('CA-08: no iPhone, a mensagem é anunciada uma vez', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');

  await renderWithProviders(<ErrorMessage>Não deu certo.</ErrorMessage>);

  expect(announce).toHaveBeenCalledTimes(1);
  expect(announce).toHaveBeenCalledWith('Não deu certo.', { queue: true });
});

test('CA-08: no Android, quem anuncia é a região viva, sem repetir', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');

  await renderWithProviders(<ErrorMessage>Não deu certo.</ErrorMessage>);

  expect(screen.getByRole('alert')).toHaveProp(
    'accessibilityLiveRegion',
    'polite',
  );
  expect(announce).not.toHaveBeenCalled();
});
