import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { RepositoryProvider, type GuardianRepository } from '../data';
import { createJsonGuardianRepository } from '../data/guardianRepository';
import guardians from '../data/guardians.json';
import { SessionProvider, useSession } from './SessionProvider';
import type { SessionStorage, StoredSession } from './sessionStorage';

const repository = createJsonGuardianRepository(guardians, 0);

function createMemoryStorage(initial: StoredSession | null = null) {
  let stored = initial;
  return {
    load: jest.fn(async () => stored),
    save: jest.fn(async (session: StoredSession) => {
      stored = session;
    }),
    clear: jest.fn(async () => {
      stored = null;
    }),
  } satisfies SessionStorage;
}

async function renderSession(
  storage: SessionStorage,
  source: GuardianRepository = repository,
) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <RepositoryProvider repository={source}>
      <SessionProvider storage={storage}>{children}</SessionProvider>
    </RepositoryProvider>
  );
  const { result } = await renderHook(() => useSession(), { wrapper });
  await waitFor(() =>
    expect(result.current.session.status).not.toBe('restoring'),
  );
  return result;
}

test('CA-03: entra com o primeiro aluno e salva só os identificadores', async () => {
  const storage = createMemoryStorage();
  const result = await renderSession(storage);
  expect(result.current.session.status).toBe('signedOut');

  await act(async () => {
    expect(await result.current.signIn('96929456004', '123456')).toBe(true);
  });

  expect(result.current.session).toMatchObject({
    status: 'signedIn',
    guardian: { firstName: 'Gustavo' },
    student: { firstName: 'Rafael' },
  });
  expect(storage.save).toHaveBeenCalledWith({
    guardianId: '1',
    studentRm: 12567,
  });
});

test('CA-04: credenciais erradas não mudam a sessão', async () => {
  const storage = createMemoryStorage();
  const result = await renderSession(storage);

  await act(async () => {
    expect(await result.current.signIn('96929456004', 'errada')).toBe(false);
  });

  expect(result.current.session.status).toBe('signedOut');
  expect(storage.save).not.toHaveBeenCalled();
});

test('CA-06: restaura o responsável e o último aluno escolhido', async () => {
  const result = await renderSession(
    createMemoryStorage({ guardianId: '1', studentRm: 12568 }),
  );

  expect(result.current.session).toMatchObject({
    status: 'signedIn',
    student: { firstName: 'Joana' },
  });
});

test('CA-07: sair apaga a sessão salva', async () => {
  const storage = createMemoryStorage({ guardianId: '1', studentRm: 12567 });
  const result = await renderSession(storage);

  await act(() => result.current.signOut());

  expect(result.current.session.status).toBe('signedOut');
  expect(await storage.load()).toBeNull();
});

test('CA-07: sair também encerra a sessão na fonte de dados', async () => {
  const source = { ...repository, signOut: jest.fn(async () => {}) };
  const result = await renderSession(
    createMemoryStorage({ guardianId: '1', studentRm: 12567 }),
    source,
  );

  await act(() => result.current.signOut());

  expect(source.signOut).toHaveBeenCalledTimes(1);
});

test('CA-07: se a limpeza falhar, a pessoa continua logada', async () => {
  const storage = createMemoryStorage({ guardianId: '1', studentRm: 12567 });
  storage.clear.mockRejectedValueOnce(new Error('keychain'));
  const result = await renderSession(storage);

  await act(async () => {
    await expect(result.current.signOut()).rejects.toThrow('keychain');
  });

  expect(result.current.session.status).toBe('signedIn');
});

test('CA-08: responsável que não existe mais volta ao login', async () => {
  const result = await renderSession(
    createMemoryStorage({ guardianId: '999', studentRm: null }),
  );

  expect(result.current.session.status).toBe('signedOut');
});

test('CA-08: falha ao ler a sessão volta ao login', async () => {
  const storage = createMemoryStorage();
  storage.load.mockRejectedValueOnce(new Error('keychain'));
  const result = await renderSession(storage);

  expect(result.current.session.status).toBe('signedOut');
});

describe('troca de aluno (spec 005)', () => {
  const signedInWith = (storage: SessionStorage) =>
    renderSession(storage, repository);

  test('CA-01: login com mais de um aluno deixa a escolha pendente, com o primeiro aluno', async () => {
    const result = await renderSession(createMemoryStorage());

    await act(async () => {
      await result.current.signIn('96929456004', '123456');
    });

    expect(result.current.session).toMatchObject({
      status: 'signedIn',
      student: { rm: 12567 },
      studentChoicePending: true,
    });
  });

  test('CA-02: login com um aluno só vai direto para as aulas', async () => {
    const result = await renderSession(createMemoryStorage());

    await act(async () => {
      await result.current.signIn('50879567007', '987654');
    });

    expect(result.current.session).toMatchObject({
      status: 'signedIn',
      studentChoicePending: false,
    });
  });

  test('CA-08: restaurar a sessão nunca deixa a escolha pendente', async () => {
    const result = await signedInWith(
      createMemoryStorage({ guardianId: '1', studentRm: 12568 }),
    );

    expect(result.current.session).toMatchObject({
      student: { rm: 12568 },
      studentChoicePending: false,
    });
  });

  test('CA-07: dispensar a escolha mantém o primeiro aluno e não pede de novo', async () => {
    const result = await renderSession(createMemoryStorage());
    await act(async () => {
      await result.current.signIn('96929456004', '123456');
    });

    await act(async () => {
      result.current.dismissStudentChoice();
    });

    expect(result.current.session).toMatchObject({
      student: { rm: 12567 },
      studentChoicePending: false,
    });
  });

  test('CA-05: escolher outro aluno troca na hora e salva só o RM novo', async () => {
    const storage = createMemoryStorage({ guardianId: '1', studentRm: 12567 });
    const result = await signedInWith(storage);

    await act(async () => {
      result.current.selectStudent(12568);
    });

    expect(result.current.session).toMatchObject({
      student: { firstName: 'Joana' },
      studentChoicePending: false,
    });
    await waitFor(() =>
      expect(storage.save).toHaveBeenCalledWith({
        guardianId: '1',
        studentRm: 12568,
      }),
    );
  });

  test('CA-06: escolher o aluno que já está selecionado não muda nada', async () => {
    const storage = createMemoryStorage({ guardianId: '1', studentRm: 12567 });
    const result = await signedInWith(storage);
    const before = result.current.session;

    await act(async () => {
      result.current.selectStudent(12567);
    });

    expect(result.current.session).toBe(before);
    expect(storage.save).not.toHaveBeenCalled();
  });

  test('um RM que não é do responsável é ignorado', async () => {
    const storage = createMemoryStorage({ guardianId: '1', studentRm: 12567 });
    const result = await signedInWith(storage);
    const before = result.current.session;

    await act(async () => {
      result.current.selectStudent(13752);
    });

    expect(result.current.session).toBe(before);
    expect(storage.save).not.toHaveBeenCalled();
  });

  test('CA-10: se não conseguir salvar, a troca acontece mesmo assim', async () => {
    const storage = createMemoryStorage({ guardianId: '1', studentRm: 12567 });
    storage.save.mockRejectedValue(new Error('keychain'));
    const result = await signedInWith(storage);

    await act(async () => {
      result.current.selectStudent(12568);
    });

    expect(result.current.session).toMatchObject({
      student: { firstName: 'Joana' },
    });
    await waitFor(() => expect(storage.save).toHaveBeenCalled());
  });

  test('duas trocas seguidas salvam na ordem, mesmo com o primeiro salvamento lento', async () => {
    let finishFirstSave = () => {};
    const storage = createMemoryStorage({ guardianId: '1', studentRm: 12567 });
    const saveNow = storage.save.getMockImplementation()!;
    storage.save.mockImplementationOnce(
      session =>
        new Promise<void>(resolve => {
          finishFirstSave = () => resolve(saveNow(session));
        }),
    );
    const result = await signedInWith(storage);

    await act(async () => {
      result.current.selectStudent(12568);
    });
    await act(async () => {
      result.current.selectStudent(12567);
    });
    // O segundo salvamento só começa depois que o primeiro terminar.
    expect(storage.save).toHaveBeenCalledTimes(1);

    await act(async () => finishFirstSave());

    await waitFor(() => expect(storage.save).toHaveBeenCalledTimes(2));
    expect(await storage.load()).toEqual({
      guardianId: '1',
      studentRm: 12567,
    });
  });

  test('CA-09: sair logo depois de trocar não deixa o aluno salvo para a próxima vez', async () => {
    let finishSave = () => {};
    const storage = createMemoryStorage({ guardianId: '1', studentRm: 12567 });
    storage.save.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finishSave = () => resolve();
        }),
    );
    const result = await signedInWith(storage);

    await act(async () => {
      result.current.selectStudent(12568);
    });
    let signedOut: Promise<void> = Promise.resolve();
    await act(async () => {
      signedOut = result.current.signOut();
    });
    // O salvamento ainda não terminou: a limpeza tem de esperar por ele.
    expect(storage.clear).not.toHaveBeenCalled();

    await act(async () => {
      finishSave();
      await signedOut;
    });

    expect(storage.clear).toHaveBeenCalledTimes(1);
    expect(result.current.session.status).toBe('signedOut');
  });

  test('CA-09: entrar de novo depois de sair pede a escolha outra vez, com o primeiro aluno', async () => {
    const result = await signedInWith(
      createMemoryStorage({ guardianId: '1', studentRm: 12568 }),
    );
    await act(() => result.current.signOut());

    await act(async () => {
      await result.current.signIn('96929456004', '123456');
    });

    expect(result.current.session).toMatchObject({
      student: { rm: 12567 },
      studentChoicePending: true,
    });
  });
});
