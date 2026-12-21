import * as Keychain from 'react-native-keychain';
import { keychainColorModeStorage as storage } from './colorModeStorage';

beforeEach(async () => {
  await Keychain.resetGenericPassword({ service: 'com.fiapschool.theme' });
  await Keychain.resetGenericPassword({ service: 'com.fiapschool.session' });
});

test('CA-01: sem escolha guardada, o app é escuro, como o Figma', async () => {
  expect(await storage.load()).toBe('dark');
});

test.each(['light', 'dark'] as const)(
  'CA-09: o tema "%s" fica guardado para a próxima abertura',
  async mode => {
    await storage.save(mode);

    expect(await storage.load()).toBe(mode);
  },
);

test('valor estranho guardado vira o escuro', async () => {
  await Keychain.setGenericPassword('theme', 'roxo', {
    service: 'com.fiapschool.theme',
  });

  expect(await storage.load()).toBe('dark');
});

test('CA-10: a escolha fica num lugar separado da sessão, que o SAIR apaga', async () => {
  await storage.save('light');
  await Keychain.resetGenericPassword({ service: 'com.fiapschool.session' });

  expect(await storage.load()).toBe('light');
});
