import { Platform, Settings } from 'react-native';
import * as Keychain from 'react-native-keychain';

/** O mínimo para reabrir a sessão. CPF e senha nunca são salvos. */
export type StoredSession = {
  guardianId: string;
  studentRm: number | null;
};

export interface SessionStorage {
  load(): Promise<StoredSession | null>;
  save(session: StoredSession): Promise<void>;
  clear(): Promise<void>;
}

const SERVICE = 'com.fiapschool.session';
const ACCOUNT = 'session';
const INSTALLED_KEY = 'sessionStorageReady';

function parseSession(value: string): StoredSession | null {
  try {
    const data = JSON.parse(value);
    const validStudent =
      data?.studentRm === null || typeof data?.studentRm === 'number';

    return typeof data?.guardianId === 'string' && validStudent
      ? { guardianId: data.guardianId, studentRm: data.studentRm }
      : null;
  } catch {
    return null;
  }
}

/**
 * No iOS o Keychain sobrevive à desinstalação, mas `Settings` (NSUserDefaults) não.
 * Sem a marca, é a primeira abertura depois de instalar: a sessão antiga é descartada.
 */
async function discardSessionFromPreviousInstall() {
  if (Platform.OS !== 'ios' || Settings.get(INSTALLED_KEY)) {
    return;
  }
  await Keychain.resetGenericPassword({ service: SERVICE });
  Settings.set({ [INSTALLED_KEY]: true });
}

export const keychainSessionStorage: SessionStorage = {
  async load() {
    await discardSessionFromPreviousInstall();
    const credentials = await Keychain.getGenericPassword({ service: SERVICE });
    return credentials ? parseSession(credentials.password) : null;
  },

  async save(session) {
    await Keychain.setGenericPassword(ACCOUNT, JSON.stringify(session), {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },

  async clear() {
    await Keychain.resetGenericPassword({ service: SERVICE });
  },
};
