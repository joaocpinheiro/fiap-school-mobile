import type { Persistence, ReactNativeAsyncStorage } from 'firebase/auth';

/**
 * No React Native, o Metro carrega a versão do `@firebase/auth` que tem esta função (condição
 * `react-native` do pacote), mas os tipos públicos não a declaram. Provado no aparelho na T2 do plano 008.
 */
declare module 'firebase/auth' {
  export function getReactNativePersistence(
    storage: ReactNativeAsyncStorage,
  ): Persistence;
}
