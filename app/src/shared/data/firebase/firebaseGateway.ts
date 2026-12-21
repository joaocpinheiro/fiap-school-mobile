import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore/lite';
import type { FirebaseServices } from './firebaseServices';

/** O pouco do Firebase que o repositório usa. Trocável nos testes por um Firebase falso. */
export type FirebaseGateway = {
  /** O `uid` de quem entrou, ou `null` quando o e-mail ou a senha não conferem. */
  signIn(email: string, password: string): Promise<string | null>;
  /** Quem está logado no aparelho, depois de ler o login guardado no Keychain. */
  currentUid(): Promise<string | null>;
  /** O documento `responsaveis/{uid}`, ou `null` se ele não existir. */
  readGuardian(uid: string): Promise<Record<string, unknown> | null>;
  signOut(): Promise<void>;
};

/**
 * Códigos que querem dizer "usuário ou senha inválida". Com a proteção contra descoberta de
 * e-mails (padrão nos projetos novos), CPF desconhecido e senha errada vêm iguais.
 */
const INVALID_LOGIN = new Set([
  'auth/invalid-credential',
  'auth/invalid-email',
  'auth/user-disabled',
  'auth/user-not-found',
  'auth/wrong-password',
]);

function errorCode(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? error.code
      : null;
  return typeof code === 'string' ? code : '';
}

export function createFirebaseGateway({
  auth,
  firestore,
}: FirebaseServices): FirebaseGateway {
  return {
    async signIn(email, password) {
      try {
        const { user } = await signInWithEmailAndPassword(
          auth,
          email,
          password,
        );
        return user.uid;
      } catch (error) {
        // Sem internet ou tentativas demais: o erro sobe, e a tela diz "Não foi possível entrar agora".
        if (INVALID_LOGIN.has(errorCode(error))) {
          return null;
        }
        throw error;
      }
    },

    async currentUid() {
      await auth.authStateReady();
      return auth.currentUser?.uid ?? null;
    },

    async readGuardian(uid) {
      const snapshot = await getDoc(doc(firestore, 'responsaveis', uid));
      return snapshot.exists() ? snapshot.data() : null;
    },

    signOut: () => signOut(auth),
  };
}
