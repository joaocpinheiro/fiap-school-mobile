import type { GuardianRepository } from '../guardianRepository';
import { parseGuardian } from '../parseGuardians';
import { parseReportCards } from '../parseReportCards';
import { parseSchedule } from '../parseSchedule';
import type { FirebaseGateway } from './firebaseGateway';

/** O Firebase entra por e-mail; a tela continua pedindo o CPF. Igual ao script `firebase/`. */
export function emailForCpf(cpf: string): string {
  return `${cpf}@responsavel.fiapschool.test`;
}

const TIMEOUT_MS = 10_000;

/** O Firebase não respondeu a tempo. Mensagem fixa: nada do pedido vai para o erro. */
export class FirebaseUnreachableError extends Error {
  constructor() {
    super('O Firebase não respondeu');
    this.name = 'FirebaseUnreachableError';
  }
}

/** Login sem os dados esperados no Firestore: erro na tela, nunca uma lista vazia. */
export class FirebaseDataError extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = 'FirebaseDataError';
  }
}

/** O Firestore "lite" não tem tempo limite próprio: o app desiste em 10 s, como no resto. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new FirebaseUnreachableError()), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

type Options = {
  gateway: FirebaseGateway;
  timeoutMs?: number;
};

/**
 * Lê os dados do Firebase (spec 008). O documento traz os campos do JSON em português, e o app
 * valida e traduz com o mesmo código do modo JSON. Se o Firebase falhar, o erro aparece: nunca
 * troca para o JSON. Cada tela lê de novo, sem cache, como na API.
 */
export function createFirebaseGuardianRepository({
  gateway,
  timeoutMs = TIMEOUT_MS,
}: Options): GuardianRepository {
  const call = <T>(promise: Promise<T>) => withTimeout(promise, timeoutMs);

  /** O documento com o `id` que o app conhece: o `uid` do login é o `id` do responsável. */
  async function readGuardianData(uid: string): Promise<unknown> {
    const data = await call(gateway.readGuardian(uid));
    if (!data) {
      throw new FirebaseDataError('Responsável sem documento no Firestore');
    }
    return { ...data, id: Number(uid) };
  }

  async function readCurrentGuardian(): Promise<unknown> {
    const uid = await call(gateway.currentUid());
    if (!uid) {
      throw new FirebaseDataError('Sem login no Firebase');
    }
    return readGuardianData(uid);
  }

  return {
    async signIn(cpf, password) {
      const uid = await call(gateway.signIn(emailForCpf(cpf), password));
      if (!uid) {
        return null;
      }
      try {
        return parseGuardian(
          await readGuardianData(uid),
          'firebase.responsavel',
        );
      } catch (error) {
        // Login sem dados válidos não fica guardado no aparelho.
        await gateway.signOut().catch(() => {});
        throw error;
      }
    },

    async findById(id) {
      const uid = await call(gateway.currentUid());
      if (uid !== id) {
        // Sem login no Firebase, ou de outro responsável: a pessoa entra de novo.
        return null;
      }
      return parseGuardian(await readGuardianData(uid), 'firebase.responsavel');
    },

    async getSchedule(studentRm) {
      return parseSchedule([await readCurrentGuardian()], studentRm);
    },

    async getReportCards(studentRm) {
      return parseReportCards([await readCurrentGuardian()], studentRm);
    },

    async signOut() {
      // Apaga o login do Keychain; não precisa de internet.
      await gateway.signOut();
    },
  };
}
