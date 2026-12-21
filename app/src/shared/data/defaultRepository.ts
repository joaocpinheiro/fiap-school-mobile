import { chooseRepository } from './chooseRepository';
import demoGuardians from './demoGuardians.json';
import { FIREBASE_CONFIG } from './firebaseConfig';
import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';

const SIGN_IN_DELAY_MS = 800;

/**
 * A fonte de dados do app: o JSON, por padrão, ou o Firebase, com a configuração preenchida (spec 008).
 * O JSON da FIAP fica como veio. O usuário de demonstração, sem alunos, vem de outro arquivo.
 */
export const guardianRepository = chooseRepository({
  firebaseConfig: FIREBASE_CONFIG,
  json: createJsonGuardianRepository(
    [...guardians, ...demoGuardians],
    SIGN_IN_DELAY_MS,
  ),
  createFirebase: config => {
    // O SDK só é carregado quando o Firebase é o escolhido: no modo JSON, ele nem roda na abertura.
    const {
      createFirebaseRepository,
    }: typeof import('./firebase') = require('./firebase');
    return createFirebaseRepository(config);
  },
});
