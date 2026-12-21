import type { FirebaseConfig } from './firebaseConfig';
import type { GuardianRepository } from './guardianRepository';

type Options = {
  firebaseConfig: FirebaseConfig | null;
  json: GuardianRepository;
  /** Só é chamada quando o Firebase é o escolhido. */
  createFirebase: (config: FirebaseConfig) => GuardianRepository;
};

/**
 * O JSON é o padrão. O Firebase só entra com a configuração preenchida (spec 008). Se ele falhar,
 * o app mostra o erro, e nunca troca para o JSON sozinho (ADR 0010).
 */
export function chooseRepository({
  firebaseConfig,
  json,
  createFirebase,
}: Options): GuardianRepository {
  return firebaseConfig ? createFirebase(firebaseConfig) : json;
}
