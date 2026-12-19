import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';

const SIGN_IN_DELAY_MS = 800;

export const guardianRepository = createJsonGuardianRepository(
  guardians,
  SIGN_IN_DELAY_MS,
);

export type { GuardianRepository } from './guardianRepository';
export type { Guardian, Student } from './models';
