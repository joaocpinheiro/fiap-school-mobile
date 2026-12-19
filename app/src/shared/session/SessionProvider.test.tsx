import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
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

async function renderSession(storage: SessionStorage) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <SessionProvider repository={repository} storage={storage}>
      {children}
    </SessionProvider>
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
    guardianId: 1,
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
    createMemoryStorage({ guardianId: 1, studentRm: 12568 }),
  );

  expect(result.current.session).toMatchObject({
    status: 'signedIn',
    student: { firstName: 'Joana' },
  });
});

test('CA-07: sair apaga a sessão salva', async () => {
  const storage = createMemoryStorage({ guardianId: 1, studentRm: 12567 });
  const result = await renderSession(storage);

  await act(() => result.current.signOut());

  expect(result.current.session.status).toBe('signedOut');
  expect(await storage.load()).toBeNull();
});

test('CA-07: se a limpeza falhar, a pessoa continua logada', async () => {
  const storage = createMemoryStorage({ guardianId: 1, studentRm: 12567 });
  storage.clear.mockRejectedValueOnce(new Error('keychain'));
  const result = await renderSession(storage);

  await act(async () => {
    await expect(result.current.signOut()).rejects.toThrow('keychain');
  });

  expect(result.current.session.status).toBe('signedIn');
});

test('CA-08: responsável que não existe mais volta ao login', async () => {
  const result = await renderSession(
    createMemoryStorage({ guardianId: 999, studentRm: null }),
  );

  expect(result.current.session.status).toBe('signedOut');
});

test('CA-08: falha ao ler a sessão volta ao login', async () => {
  const storage = createMemoryStorage();
  storage.load.mockRejectedValueOnce(new Error('keychain'));
  const result = await renderSession(storage);

  expect(result.current.session.status).toBe('signedOut');
});
