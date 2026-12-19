import { Platform, Settings } from 'react-native';
import * as Keychain from 'react-native-keychain';
import { keychainSessionStorage } from './sessionStorage';

const session = { guardianId: 1, studentRm: 12567 };

function mockPlatform(os: typeof Platform.OS) {
  jest.replaceProperty(Platform, 'OS', os);
}

afterEach(async () => {
  jest.restoreAllMocks();
  await Keychain.resetGenericPassword({ service: 'com.fiapschool.session' });
});

describe('sessão no Keychain', () => {
  beforeEach(() => mockPlatform('android'));

  test('CA-06: devolve a sessão que foi salva', async () => {
    await keychainSessionStorage.save(session);

    expect(await keychainSessionStorage.load()).toEqual(session);
  });

  test('CA-07: depois de limpar, não há sessão', async () => {
    await keychainSessionStorage.save(session);
    await keychainSessionStorage.clear();

    expect(await keychainSessionStorage.load()).toBeNull();
  });

  test.each(['{quebrado', '{}', '{"guardianId":"1","studentRm":null}', 'null'])(
    'CA-08: conteúdo inválido (%s) é ignorado',
    async content => {
      await Keychain.setGenericPassword('session', content, {
        service: 'com.fiapschool.session',
      });

      expect(await keychainSessionStorage.load()).toBeNull();
    },
  );
});

describe('reinstalação no iOS', () => {
  beforeEach(() => mockPlatform('ios'));

  test('a primeira abertura descarta a sessão da instalação anterior', async () => {
    jest.spyOn(Settings, 'get').mockReturnValue(undefined);
    const set = jest.spyOn(Settings, 'set').mockImplementation(() => {});
    await keychainSessionStorage.save(session);

    expect(await keychainSessionStorage.load()).toBeNull();
    expect(set).toHaveBeenCalledWith({ sessionStorageReady: true });
  });

  test('CA-06: nas aberturas seguintes a sessão é mantida', async () => {
    jest.spyOn(Settings, 'get').mockReturnValue(true);
    await keychainSessionStorage.save(session);

    expect(await keychainSessionStorage.load()).toEqual(session);
  });
});
