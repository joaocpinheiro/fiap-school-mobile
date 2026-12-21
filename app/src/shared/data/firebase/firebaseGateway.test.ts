import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore/lite';
import type { FirebaseServices } from './firebaseServices';
import { createFirebaseGateway } from './firebaseGateway';

jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(async () => {}),
}));
jest.mock('firebase/firestore/lite', () => ({
  doc: jest.fn((_db: unknown, ...path: string[]) => path.join('/')),
  getDoc: jest.fn(),
}));

const auth = {
  authStateReady: jest.fn(async () => {}),
  currentUser: null as { uid: string } | null,
};
const services = {
  auth,
  firestore: 'firestore',
} as unknown as FirebaseServices;
const gateway = createFirebaseGateway(services);

function firebaseError(code: string) {
  return Object.assign(new Error(`Firebase: Error (${code}).`), { code });
}

beforeEach(() => {
  jest.clearAllMocks();
  auth.currentUser = null;
});

describe('ponte com o SDK do Firebase', () => {
  test('login certo devolve o uid', async () => {
    jest
      .mocked(signInWithEmailAndPassword)
      .mockResolvedValue({ user: { uid: '1' } } as never);

    expect(await gateway.signIn('e@x.test', 'senha')).toBe('1');
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
      auth,
      'e@x.test',
      'senha',
    );
  });

  test.each([
    'auth/invalid-credential',
    'auth/user-not-found',
    'auth/wrong-password',
  ])('CA-05: %s devolve null ("Usuário ou senha inválida")', async code => {
    jest
      .mocked(signInWithEmailAndPassword)
      .mockRejectedValue(firebaseError(code));

    expect(await gateway.signIn('e@x.test', 'senha')).toBeNull();
  });

  test.each(['auth/network-request-failed', 'auth/too-many-requests'])(
    'CA-07: %s sobe como erro ("Não foi possível entrar agora")',
    async code => {
      jest
        .mocked(signInWithEmailAndPassword)
        .mockRejectedValue(firebaseError(code));

      await expect(gateway.signIn('e@x.test', 'senha')).rejects.toThrow(code);
    },
  );

  test('CA-08: espera o login guardado ser lido antes de dizer quem está logado', async () => {
    auth.authStateReady.mockImplementation(async () => {
      auth.currentUser = { uid: '2' };
    });

    expect(await gateway.currentUid()).toBe('2');
  });

  test('lê o documento do responsável em responsaveis/{uid}', async () => {
    jest.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => ({ primeiroNome: 'Gustavo' }),
    } as never);

    expect(await gateway.readGuardian('1')).toEqual({
      primeiroNome: 'Gustavo',
    });
    expect(doc).toHaveBeenCalledWith('firestore', 'responsaveis', '1');
  });

  test('documento que não existe volta como null', async () => {
    jest.mocked(getDoc).mockResolvedValue({ exists: () => false } as never);

    expect(await gateway.readGuardian('1')).toBeNull();
  });

  test('CA-10: sair encerra a sessão do Firebase no aparelho', async () => {
    await gateway.signOut();

    expect(signOut).toHaveBeenCalledWith(auth);
  });
});
