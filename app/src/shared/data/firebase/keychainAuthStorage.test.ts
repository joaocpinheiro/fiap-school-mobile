import { Platform, Settings } from 'react-native';
import * as Keychain from 'react-native-keychain';
import { keychainAuthStorage } from './keychainAuthStorage';

const SERVICE = 'com.fiapschool.firebaseAuth';
const USER_KEY = 'firebase:authUser:chave:[DEFAULT]';

function mockPlatform(os: typeof Platform.OS) {
  jest.replaceProperty(Platform, 'OS', os);
}

beforeEach(() => mockPlatform('android'));

afterEach(async () => {
  jest.restoreAllMocks();
  await Keychain.resetGenericPassword({ service: SERVICE });
});

describe('login do Firebase no Keychain', () => {
  test('CA-08: devolve o que foi guardado, para continuar logado ao reabrir', async () => {
    await keychainAuthStorage.setItem(USER_KEY, '{"uid":"1"}');

    expect(await keychainAuthStorage.getItem(USER_KEY)).toBe('{"uid":"1"}');
  });

  test('chave que nunca foi guardada volta como null', async () => {
    expect(await keychainAuthStorage.getItem(USER_KEY)).toBeNull();
  });

  test('guarda no Keychain, só com o celular desbloqueado e sem sair do aparelho', async () => {
    await keychainAuthStorage.setItem(USER_KEY, 'valor');

    expect(Keychain.setGenericPassword).toHaveBeenLastCalledWith(
      'firebase',
      JSON.stringify({ [USER_KEY]: 'valor' }),
      {
        service: SERVICE,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      },
    );
  });

  test('CA-10: remover apaga a chave e, sem mais nada guardado, o item do Keychain', async () => {
    await keychainAuthStorage.setItem(USER_KEY, 'valor');
    await keychainAuthStorage.removeItem(USER_KEY);

    expect(await keychainAuthStorage.getItem(USER_KEY)).toBeNull();
    expect(await Keychain.getGenericPassword({ service: SERVICE })).toBe(false);
  });

  test('gravações seguidas, sem esperar, não se perdem', async () => {
    await Promise.all([
      keychainAuthStorage.setItem('a', '1'),
      keychainAuthStorage.setItem('b', '2'),
      keychainAuthStorage.removeItem('a'),
    ]);

    expect(await keychainAuthStorage.getItem('a')).toBeNull();
    expect(await keychainAuthStorage.getItem('b')).toBe('2');
  });

  test.each(['{quebrado', 'null', '{"chave":1}'])(
    'conteúdo inválido (%s) é tratado como vazio',
    async content => {
      await Keychain.setGenericPassword('firebase', content, {
        service: SERVICE,
      });

      expect(await keychainAuthStorage.getItem('chave')).toBeNull();
    },
  );
});

describe('reinstalação no iOS', () => {
  beforeEach(() => mockPlatform('ios'));

  test('a primeira abertura descarta o login da instalação anterior', async () => {
    jest.spyOn(Settings, 'get').mockReturnValue(undefined);
    const set = jest.spyOn(Settings, 'set').mockImplementation(() => {});
    await Keychain.setGenericPassword(
      'firebase',
      JSON.stringify({ [USER_KEY]: 'antigo' }),
      { service: SERVICE },
    );

    expect(await keychainAuthStorage.getItem(USER_KEY)).toBeNull();
    expect(set).toHaveBeenCalledWith({ firebaseAuthStorageReady: true });
  });

  test('depois da primeira abertura, o login é mantido', async () => {
    jest.spyOn(Settings, 'get').mockReturnValue(true);
    await keychainAuthStorage.setItem(USER_KEY, 'atual');

    expect(await keychainAuthStorage.getItem(USER_KEY)).toBe('atual');
  });
});
