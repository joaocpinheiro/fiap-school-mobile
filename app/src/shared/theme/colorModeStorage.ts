import * as Keychain from 'react-native-keychain';

export type ColorMode = 'light' | 'dark';

export interface ColorModeStorage {
  load(): Promise<ColorMode>;
  save(mode: ColorMode): Promise<void>;
}

// Separado da sessão: o SAIR apaga a sessão, e o tema é do aparelho, não do responsável.
const SERVICE = 'com.fiapschool.theme';
const ACCOUNT = 'theme';

/**
 * O tema escolhido no ícone do cabeçalho, no Keychain/Keystore que o app já usa para a sessão: não é
 * dado sensível, mas assim não entra dependência nova só para guardar uma palavra. Sem escolha,
 * vale o escuro do Figma.
 */
export const keychainColorModeStorage: ColorModeStorage = {
  async load() {
    const credentials = await Keychain.getGenericPassword({ service: SERVICE });
    return credentials && credentials.password === 'light' ? 'light' : 'dark';
  },

  async save(mode) {
    await Keychain.setGenericPassword(ACCOUNT, mode, {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },
};
