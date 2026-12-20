import * as Keychain from 'react-native-keychain';

/** Onde o repositório da API guarda o token. A sessão do app não sabe que ele existe. */
export interface TokenStorage {
  load(): Promise<string | null>;
  save(token: string): Promise<void>;
  clear(): Promise<void>;
}

// Item próprio, separado da sessão (`com.fiapschool.session`): a sessão não depende da fonte de dados.
const SERVICE = 'com.fiapschool.apiToken';
const ACCOUNT = 'token';

/** Token no Keychain (iOS) e no Keystore (Android), nunca no AsyncStorage. */
export const keychainTokenStorage: TokenStorage = {
  async load() {
    const credentials = await Keychain.getGenericPassword({ service: SERVICE });
    return credentials && credentials.password ? credentials.password : null;
  },

  async save(token) {
    await Keychain.setGenericPassword(ACCOUNT, token, {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },

  async clear() {
    await Keychain.resetGenericPassword({ service: SERVICE });
  },
};
