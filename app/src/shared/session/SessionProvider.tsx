import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import { useRepository, type Guardian, type Student } from '../data';
import { keychainSessionStorage, type SessionStorage } from './sessionStorage';

type SessionState =
  | { status: 'restoring' }
  | { status: 'signedOut' }
  | {
      status: 'signedIn';
      guardian: Guardian;
      student: Student | null;
      /**
       * Só o login com mais de um aluno liga isto: a tela de escolha deve abrir sozinha.
       * Fica na memória e nunca é salvo, então reabrir o app não pergunta de novo.
       */
      studentChoicePending: boolean;
    };

type SessionAction =
  | {
      type: 'signedIn';
      guardian: Guardian;
      student: Student | null;
      studentChoicePending: boolean;
    }
  | { type: 'studentSelected'; student: Student }
  | { type: 'studentChoiceDismissed' }
  | { type: 'signedOut' };

type SessionContextValue = {
  session: SessionState;
  /** Devolve `false` quando o CPF ou a senha não conferem. */
  signIn(cpf: string, password: string): Promise<boolean>;
  signOut(): Promise<void>;
  /** Troca o aluno na hora e salva a escolha em segundo plano. Um RM que não é do responsável é ignorado. */
  selectStudent(rm: number): void;
  /** Encerra a escolha pendente depois do login, ficando com o aluno que já está selecionado. */
  dismissStudentChoice(): void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function sessionReducer(
  state: SessionState,
  action: SessionAction,
): SessionState {
  switch (action.type) {
    case 'signedIn':
      return {
        status: 'signedIn',
        guardian: action.guardian,
        student: action.student,
        studentChoicePending: action.studentChoicePending,
      };
    case 'studentSelected':
      return state.status === 'signedIn'
        ? { ...state, student: action.student, studentChoicePending: false }
        : state;
    case 'studentChoiceDismissed':
      return state.status === 'signedIn' && state.studentChoicePending
        ? { ...state, studentChoicePending: false }
        : state;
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
  /** Trocável nos testes, para não depender do Keychain. */
  storage?: SessionStorage;
};

export function SessionProvider({
  children,
  storage = keychainSessionStorage,
}: Props) {
  const repository = useRepository();
  const [session, dispatch] = useReducer(sessionReducer, {
    status: 'restoring',
  });
  // Os salvamentos da escolha do aluno, em fila: valem na ordem, e o "SAIR" espera por eles.
  const pendingSave = useRef<Promise<void>>(Promise.resolve());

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
            studentChoicePending: false,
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
      dispatch({
        type: 'signedIn',
        guardian,
        student,
        studentChoicePending: guardian.students.length > 1,
      });
      return true;
    },
    [repository, storage],
  );

  const signOut = useCallback(async () => {
    // Se algum passo falhar, o erro sobe e a pessoa continua logada: nunca fingir que saiu.
    // Sem esperar o salvamento do aluno, ele poderia gravar a sessão depois da limpeza.
    await pendingSave.current;
    await repository.signOut();
    await storage.clear();
    dispatch({ type: 'signedOut' });
  }, [repository, storage]);

  const selectStudent = useCallback(
    (rm: number) => {
      if (session.status !== 'signedIn' || session.student?.rm === rm) {
        return;
      }
      const student = session.guardian.students.find(item => item.rm === rm);
      if (!student) {
        return;
      }
      dispatch({ type: 'studentSelected', student });
      const stored = { guardianId: session.guardian.id, studentRm: rm };
      // Falhar ao salvar não desfaz a troca: no pior caso, a próxima abertura volta ao aluno anterior.
      pendingSave.current = pendingSave.current
        .then(() => storage.save(stored))
        .catch(() => {});
    },
    [session, storage],
  );

  const dismissStudentChoice = useCallback(
    () => dispatch({ type: 'studentChoiceDismissed' }),
    [],
  );

  const value = useMemo(
    () => ({
      session,
      signIn,
      signOut,
      selectStudent,
      dismissStudentChoice,
    }),
    [session, signIn, signOut, selectStudent, dismissStudentChoice],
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
