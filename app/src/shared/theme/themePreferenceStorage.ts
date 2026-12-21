import * as Keychain from 'react-native-keychain';

/** "system" segue o modo do celular; "light" e "dark" fixam o tema no app. */
export type ThemePreference = 'system' | 'light' | 'dark';

export interface ThemePreferenceStorage {
  load(): Promise<ThemePreference>;
  save(preference: ThemePreference): Promise<void>;
}

// Separado da sessão: o SAIR apaga a sessão, e o tema é do aparelho, não do responsável.
const SERVICE = 'com.fiapschool.theme';
const ACCOUNT = 'theme';
const PREFERENCES: readonly string[] = ['system', 'light', 'dark'];

function isPreference(value: string): value is ThemePreference {
  return PREFERENCES.includes(value);
}

/**
 * A escolha do tema, no Keychain/Keystore que o app já usa para a sessão: não é dado sensível, mas
 * assim não entra dependência nova só para guardar uma palavra.
 */
export const keychainThemePreferenceStorage: ThemePreferenceStorage = {
  async load() {
    const credentials = await Keychain.getGenericPassword({ service: SERVICE });
    return credentials && isPreference(credentials.password)
      ? credentials.password
      : 'system';
  },

  async save(preference) {
    await Keychain.setGenericPassword(ACCOUNT, preference, {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },
};
