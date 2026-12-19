import { renderHook, waitFor, act } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { RepositoryProvider, type GuardianRepository } from '../../shared/data';
import { createJsonGuardianRepository } from '../../shared/data/guardianRepository';
import guardians from '../../shared/data/guardians.json';
import { useSchedule } from './useSchedule';

const jsonRepository = createJsonGuardianRepository(guardians, 0);

function renderSchedule(rm: number, repository: GuardianRepository) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <RepositoryProvider repository={repository}>{children}</RepositoryProvider>
  );
  return renderHook<ReturnType<typeof useSchedule>, { studentRm: number }>(
    ({ studentRm }) => useSchedule(studentRm),
    {
      wrapper,
      initialProps: { studentRm: rm },
    },
  );
}

test('CA-07: carrega até a resposta chegar e termina com os dias da agenda', async () => {
  let release: () => void = () => {};
  const gate = new Promise<void>(resolve => {
    release = resolve;
  });
  const { result } = await renderSchedule(12567, {
    ...jsonRepository,
    getSchedule: async rm => {
      await gate;
      return jsonRepository.getSchedule(rm);
    },
  });
  expect(result.current.state.status).toBe('loading');

  await act(async () => release());

  await waitFor(() => expect(result.current.state.status).toBe('ready'));
  expect(result.current.state).toMatchObject({
    days: expect.arrayContaining([
      expect.objectContaining({ date: '2025-03-17' }),
    ]),
  });
});

test('CA-08: falha vira erro, e reload busca de novo', async () => {
  const getSchedule = jest
    .fn<ReturnType<GuardianRepository['getSchedule']>, [number]>()
    .mockRejectedValueOnce(new Error('indisponível'))
    .mockResolvedValue([]);
  const { result } = await renderSchedule(12567, {
    ...jsonRepository,
    getSchedule,
  });

  await waitFor(() => expect(result.current.state.status).toBe('error'));
  await act(async () => result.current.reload());

  await waitFor(() => expect(result.current.state.status).toBe('ready'));
  expect(getSchedule).toHaveBeenCalledTimes(2);
});

test('ao trocar de aluno, busca a agenda do novo e descarta a resposta antiga', async () => {
  let resolveFirst: (days: []) => void = () => {};
  const getSchedule = jest.fn(
    (rm: number) =>
      new Promise<[]>(resolve => {
        if (rm === 12567) {
          resolveFirst = resolve;
        } else {
          resolve([]);
        }
      }),
  );
  const { result, rerender } = await renderSchedule(12567, {
    ...jsonRepository,
    getSchedule,
  });

  await rerender({ studentRm: 12568 });
  await waitFor(() => expect(result.current.state.status).toBe('ready'));
  await act(async () => resolveFirst([]));

  expect(getSchedule).toHaveBeenCalledWith(12568);
  expect(result.current.state.status).toBe('ready');
});
