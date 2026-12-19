import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';

const SIGN_IN_DELAY_MS = 800;

/** A fonte de dados do app. Trocar o JSON por uma API ou pelo Firebase é mudar só esta linha. */
export const guardianRepository = createJsonGuardianRepository(
  guardians,
  SIGN_IN_DELAY_MS,
);
