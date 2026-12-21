import { chooseRepository } from './chooseRepository';
import demoGuardians from './demoGuardians.json';
import { FIREBASE_CONFIG } from './firebaseConfig';
import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';

const SIGN_IN_DELAY_MS = 800;

/**
 * A fonte de dados do app: o Firebase do projeto, que é o padrão (spec 011), ou o JSON, depois de
 * `yarn firebase:config --clear`.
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
