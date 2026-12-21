import * as Keychain from 'react-native-keychain';
import { keychainThemePreferenceStorage as storage } from './themePreferenceStorage';

beforeEach(async () => {
  await Keychain.resetGenericPassword({ service: 'com.fiapschool.theme' });
  await Keychain.resetGenericPassword({ service: 'com.fiapschool.session' });
});

test('CA-09: sem escolha guardada, vale o padrão do celular', async () => {
  expect(await storage.load()).toBe('system');
});

test.each(['light', 'dark', 'system'] as const)(
  'CA-09: a escolha "%s" fica guardada para a próxima abertura',
  async preference => {
    await storage.save(preference);

    expect(await storage.load()).toBe(preference);
  },
);

test('valor estranho guardado vira o padrão do celular', async () => {
  await Keychain.setGenericPassword('theme', 'roxo', {
    service: 'com.fiapschool.theme',
  });

  expect(await storage.load()).toBe('system');
});

test('CA-10: a escolha fica num lugar separado da sessão, que o SAIR apaga', async () => {
  await storage.save('light');
  await Keychain.resetGenericPassword({ service: 'com.fiapschool.session' });

  expect(await storage.load()).toBe('light');
});
