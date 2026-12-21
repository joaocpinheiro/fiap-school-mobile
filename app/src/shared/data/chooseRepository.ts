import type { FirebaseConfig } from './firebaseConfig';
import type { GuardianRepository } from './guardianRepository';

type Options = {
  firebaseConfig: FirebaseConfig | null;
  json: GuardianRepository;
  /** Só é chamada quando o Firebase é o escolhido. */
  createFirebase: (config: FirebaseConfig) => GuardianRepository;
};

/**
 * Com a configuração preenchida, o Firebase, que é o padrão (spec 011); sem ela, o JSON. Se o Firebase
 * falhar, o app mostra o erro, e nunca troca para o JSON sozinho (ADR 0010).
 */
export function chooseRepository({
  firebaseConfig,
  json,
  createFirebase,
}: Options): GuardianRepository {
  return firebaseConfig ? createFirebase(firebaseConfig) : json;
}
