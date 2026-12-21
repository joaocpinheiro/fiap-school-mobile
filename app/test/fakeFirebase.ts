/**
 * Firebase falso, em memória, para os testes do modo Firebase (spec 008).
 * Tem as mesmas contas e os mesmos documentos que o script `firebase/` carrega:
 * login pelo e-mail montado com o CPF, `uid` igual ao `id`, documento sem CPF, e-mail nem senha.
 * Imita também as regras: cada um lê só o próprio documento.
 */
import demoGuardians from '../src/shared/data/demoGuardians.json';
import type { FirebaseGateway } from '../src/shared/data/firebase/firebaseGateway';
import guardians from '../src/shared/data/guardians.json';

type Document = Record<string, unknown>;

export function createFakeFirebase() {
  const accounts = new Map<string, { uid: string; password: string }>();
  const documents = new Map<string, Document>();

  for (const raw of [...guardians, ...demoGuardians] as Document[]) {
    const uid = String(raw.id);
    accounts.set(`${raw.cpf}@responsavel.fiapschool.test`, {
      uid,
      password: String(raw.senha),
    });
    documents.set(uid, {
      primeiroNome: raw.primeiroNome,
      sobrenome: raw.sobrenome,
      alunos: raw.alunos ?? [],
    });
  }

  const state = {
    online: true,
    /** O Firebase recebe o pedido e nunca responde. */
    silent: false,
    /** O login guardado no aparelho (no app de verdade, no Keychain). */
    currentUid: null as string | null,
    reads: 0,
    /** A internet cai depois de tantas leituras do Firestore (o login também lê uma vez). */
    offlineAfterReads: null as number | null,
  };

  async function network() {
    if (state.silent) {
      await new Promise<never>(() => {});
    }
    if (!state.online) {
      throw new Error('Firebase: Error (auth/network-request-failed).');
    }
  }

  const gateway: FirebaseGateway = {
    async signIn(email, password) {
      await network();
      const account = accounts.get(email);
      if (!account || account.password !== password) {
        return null;
      }
      state.currentUid = account.uid;
      return account.uid;
    },

    async currentUid() {
      return state.currentUid;
    },

    async readGuardian(uid) {
      if (
        state.offlineAfterReads !== null &&
        state.reads >= state.offlineAfterReads
      ) {
        state.online = false;
      }
      await network();
      state.reads += 1;
      if (uid !== state.currentUid) {
        throw new Error('Missing or insufficient permissions.');
      }
      return documents.get(uid) ?? null;
    },

    async signOut() {
      // Como no SDK: apaga o login do aparelho, sem precisar de internet.
      state.currentUid = null;
    },
  };

  return { gateway, state, documents };
}
