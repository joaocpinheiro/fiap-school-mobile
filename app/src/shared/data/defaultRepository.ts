import demoGuardians from './demoGuardians.json';
import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';

const SIGN_IN_DELAY_MS = 800;

/**
 * A fonte de dados do app. Trocar o JSON por uma API ou pelo Firebase é mudar só esta linha.
 * O JSON da FIAP fica como veio. O usuário de demonstração, sem alunos, vem de outro arquivo.
 */
export const guardianRepository = createJsonGuardianRepository(
  [...guardians, ...demoGuardians],
  SIGN_IN_DELAY_MS,
);
