import { Platform } from 'react-native';
import { createApiClient } from './api/apiClient';
import { createApiGuardianRepository } from './api/apiGuardianRepository';
import { keychainTokenStorage } from './api/tokenStorage';
import { API_BASE_URL } from './apiConfig';
import { chooseRepository, unreachableHint } from './chooseRepository';
import demoGuardians from './demoGuardians.json';
import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';

const SIGN_IN_DELAY_MS = 800;

/**
 * A fonte de dados do app: o JSON, por padrão, ou a API própria (spec 007), em desenvolvimento.
 * O JSON da FIAP fica como veio. O usuário de demonstração, sem alunos, vem de outro arquivo.
 */
export const guardianRepository = chooseRepository({
  apiBaseUrl: API_BASE_URL,
  isDev: __DEV__,
  json: createJsonGuardianRepository(
    [...guardians, ...demoGuardians],
    SIGN_IN_DELAY_MS,
  ),
  createApi: baseUrl =>
    createApiGuardianRepository({
      client: createApiClient({
        baseUrl,
        // `console.log` aparece no React Native DevTools e no logcat; `console.warn` cobriria a tela.
        onUnreachable: () => console.log(unreachableHint(baseUrl, Platform.OS)),
      }),
      tokens: keychainTokenStorage,
    }),
});
