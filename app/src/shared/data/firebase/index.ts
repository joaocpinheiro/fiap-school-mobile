import type { FirebaseConfig } from '../firebaseConfig';
import type { GuardianRepository } from '../guardianRepository';
import { createFirebaseGateway } from './firebaseGateway';
import { createFirebaseGuardianRepository } from './firebaseGuardianRepository';
import { createFirebaseServices } from './firebaseServices';

/** O repositório do Firebase ligado ao SDK de verdade. */
export function createFirebaseRepository(
  config: FirebaseConfig,
): GuardianRepository {
  return createFirebaseGuardianRepository({
    gateway: createFirebaseGateway(createFirebaseServices(config)),
  });
}
