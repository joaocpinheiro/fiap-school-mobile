import * as Keychain from 'react-native-keychain';
import { keychainTokenStorage } from './tokenStorage';

const SERVICE = 'com.fiapschool.apiToken';
const SESSION_SERVICE = 'com.fiapschool.session';

afterEach(async () => {
  await Keychain.resetGenericPassword({ service: SERVICE });
  await Keychain.resetGenericPassword({ service: SESSION_SERVICE });
});

describe('token da API no Keychain', () => {
  test('CA-10: devolve o token salvo, para reabrir o app logado', async () => {
    await keychainTokenStorage.save('abc');

    expect(await keychainTokenStorage.load()).toBe('abc');
  });

  test('sem token salvo, devolve null', async () => {
    expect(await keychainTokenStorage.load()).toBeNull();
  });

  test('o token só abre com o celular desbloqueado e não sai deste aparelho', async () => {
    await keychainTokenStorage.save('abc');

    expect(Keychain.setGenericPassword).toHaveBeenLastCalledWith(
      'token',
      'abc',
      {
        service: SERVICE,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      },
    );
  });

  test('CA-12: depois de apagar, não há token', async () => {
    await keychainTokenStorage.save('abc');
    await keychainTokenStorage.clear();

    expect(await keychainTokenStorage.load()).toBeNull();
  });

  test('fica num item próprio: apagar o token não mexe na sessão salva', async () => {
    await Keychain.setGenericPassword('session', '{"guardianId":"1"}', {
      service: SESSION_SERVICE,
    });
    await keychainTokenStorage.save('abc');

    await keychainTokenStorage.clear();

    const session = await Keychain.getGenericPassword({
      service: SESSION_SERVICE,
    });
    expect(session && session.password).toBe('{"guardianId":"1"}');
  });
});
