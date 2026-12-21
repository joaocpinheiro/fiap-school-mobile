import type { ReactNativeAsyncStorage } from 'firebase/auth';
import { Platform, Settings } from 'react-native';
import * as Keychain from 'react-native-keychain';

const SERVICE = 'com.fiapschool.firebaseAuth';
const ACCOUNT = 'firebase';
const INSTALLED_KEY = 'firebaseAuthStorageReady';

type Items = Record<string, string>;

function parseItems(value: string): Items {
  try {
    const data: unknown = JSON.parse(value);
    const valid =
      typeof data === 'object' &&
      data !== null &&
      !Array.isArray(data) &&
      Object.values(data).every(item => typeof item === 'string');
    return valid ? (data as Items) : {};
  } catch {
    return {};
  }
}

/** Como no `sessionStorage`: no iOS o Keychain sobrevive à desinstalação, e o login antigo é descartado. */
async function discardFromPreviousInstall() {
  if (Platform.OS !== 'ios' || Settings.get(INSTALLED_KEY)) {
    return;
  }
  await Keychain.resetGenericPassword({ service: SERVICE });
  Settings.set({ [INSTALLED_KEY]: true });
}

async function readItems(): Promise<Items> {
  await discardFromPreviousInstall();
  const credentials = await Keychain.getGenericPassword({ service: SERVICE });
  return credentials ? parseItems(credentials.password) : {};
}

async function writeItems(items: Items) {
  if (Object.keys(items).length === 0) {
    await Keychain.resetGenericPassword({ service: SERVICE });
    return;
  }
  await Keychain.setGenericPassword(ACCOUNT, JSON.stringify(items), {
    service: SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

// Cada operação lê e regrava o item inteiro: em fila, duas gravações seguidas não se atropelam.
let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task);
  queue = result.catch(() => undefined);
  return result;
}

/**
 * Onde o Firebase guarda o login no aparelho: no Keychain/Keystore, nunca no AsyncStorage (AGENTS.md).
 * Tudo num item só, para dar para apagar de uma vez na reinstalação do iOS.
 */
export const keychainAuthStorage: ReactNativeAsyncStorage = {
  getItem: key => enqueue(async () => (await readItems())[key] ?? null),

  setItem: (key, value) =>
    enqueue(async () => {
      const items = await readItems();
      await writeItems({ ...items, [key]: value });
    }),

  removeItem: key =>
    enqueue(async () => {
      const items = await readItems();
      delete items[key];
      await writeItems(items);
    }),
};
