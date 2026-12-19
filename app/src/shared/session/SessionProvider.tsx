import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import {
  guardianRepository,
  type Guardian,
  type GuardianRepository,
  type Student,
} from '../data';
import { keychainSessionStorage, type SessionStorage } from './sessionStorage';

type SessionState =
  | { status: 'restoring' }
  | { status: 'signedOut' }
  | { status: 'signedIn'; guardian: Guardian; student: Student | null };

type SessionAction =
  | { type: 'signedIn'; guardian: Guardian; student: Student | null }
  | { type: 'signedOut' };

type SessionContextValue = {
  session: SessionState;
  /** Devolve `false` quando o CPF ou a senha não conferem. */
  signIn(cpf: string, password: string): Promise<boolean>;
  signOut(): Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function sessionReducer(
  _state: SessionState,
  action: SessionAction,
): SessionState {
  switch (action.type) {
    case 'signedIn':
      return {
        status: 'signedIn',
        guardian: action.guardian,
        student: action.student,
      };
    case 'signedOut':
      return { status: 'signedOut' };
  }
}

/** O último aluno escolhido; se ele não existir mais, o primeiro da lista. */
function pickStudent(guardian: Guardian, rm: number | null): Student | null {
  return (
    guardian.students.find(student => student.rm === rm) ??
    guardian.students[0] ??
    null
  );
}

type Props = {
  children: ReactNode;
  /** Trocáveis nos testes, para não depender do JSON nem do Keychain. */
  repository?: GuardianRepository;
  storage?: SessionStorage;
};

export function SessionProvider({
  children,
  repository = guardianRepository,
  storage = keychainSessionStorage,
}: Props) {
  const [session, dispatch] = useReducer(sessionReducer, {
    status: 'restoring',
  });

  useEffect(() => {
    let active = true;

    async function restore(): Promise<SessionAction> {
      const stored = await storage.load();
      const guardian = stored && (await repository.findById(stored.guardianId));
      return guardian
        ? {
            type: 'signedIn',
            guardian,
            student: pickStudent(guardian, stored.studentRm),
          }
        : { type: 'signedOut' };
    }

    restore()
      // Sessão ilegível não pode travar o app: a pessoa só precisa entrar de novo.
      .catch((): SessionAction => ({ type: 'signedOut' }))
      .then(action => active && dispatch(action));

    return () => {
      active = false;
    };
  }, [repository, storage]);

  const signIn = useCallback(
    async (cpf: string, password: string) => {
      const guardian = await repository.signIn(cpf, password);
      if (!guardian) {
        return false;
      }

      const student = pickStudent(guardian, null);
      try {
        await storage.save({
          guardianId: guardian.id,
          studentRm: student?.rm ?? null,
        });
      } catch {
        // Sem conseguir salvar, a pessoa entra mesmo assim; só terá de fazer login na próxima abertura.
      }
      dispatch({ type: 'signedIn', guardian, student });
      return true;
    },
    [repository, storage],
  );

  const signOut = useCallback(async () => {
    // Se algum passo falhar, o erro sobe e a pessoa continua logada: nunca fingir que saiu.
    await repository.signOut();
    await storage.clear();
    dispatch({ type: 'signedOut' });
  }, [repository, storage]);

  const value = useMemo(
    () => ({ session, signIn, signOut }),
    [session, signIn, signOut],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error('useSession precisa estar dentro de <SessionProvider>');
  }
  return value;
}
