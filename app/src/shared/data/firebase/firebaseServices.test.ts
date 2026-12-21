import { initializeApp, setLogLevel } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore/lite';
import { createFirebaseServices } from './firebaseServices';
import { keychainAuthStorage } from './keychainAuthStorage';

jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(() => 'app'),
  setLogLevel: jest.fn(),
}));
jest.mock('firebase/auth', () => ({
  getReactNativePersistence: jest.fn(() => 'persistencia-keychain'),
  initializeAuth: jest.fn(() => 'auth'),
}));
jest.mock('firebase/firestore/lite', () => ({
  getFirestore: jest.fn(() => 'firestore'),
}));

const config = {
  apiKey: 'chave',
  authDomain: 'projeto.firebaseapp.com',
  projectId: 'projeto',
  appId: '1:2:web:3',
};

describe('serviços do Firebase', () => {
  test('CA-08: o login do Firebase é guardado no Keychain, nunca no AsyncStorage', () => {
    const services = createFirebaseServices(config);

    expect(initializeApp).toHaveBeenCalledWith(config);
    expect(getReactNativePersistence).toHaveBeenCalledWith(keychainAuthStorage);
    expect(initializeAuth).toHaveBeenCalledWith('app', {
      persistence: 'persistencia-keychain',
    });
    expect(getFirestore).toHaveBeenCalledWith('app');
    expect(services).toEqual({ auth: 'auth', firestore: 'firestore' });
  });

  test('o SDK não escreve no log: os avisos dele trazem a URL do pedido', () => {
    createFirebaseServices(config);

    expect(setLogLevel).toHaveBeenCalledWith('silent');
  });
});
