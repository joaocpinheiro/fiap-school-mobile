import { initializeApp, setLogLevel } from 'firebase/app';
import {
  getReactNativePersistence,
  initializeAuth,
  type Auth,
} from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore/lite';
import type { FirebaseConfig } from '../firebaseConfig';
import { keychainAuthStorage } from './keychainAuthStorage';

export type FirebaseServices = { auth: Auth; firestore: Firestore };

/**
 * Liga o app ao Firebase. O login fica guardado no Keychain, para continuar valendo ao reabrir.
 * O Firestore "lite" só lê, por HTTPS, sem conexão aberta nem cache offline (plano 008).
 */
export function createFirebaseServices(
  config: FirebaseConfig,
): FirebaseServices {
  // Os avisos do SDK trazem a URL do pedido, com a chave web. O app trata os erros e mostra a mensagem.
  setLogLevel('silent');
  const app = initializeApp(config);
  return {
    auth: initializeAuth(app, {
      persistence: getReactNativePersistence(keychainAuthStorage),
    }),
    firestore: getFirestore(app),
  };
}
