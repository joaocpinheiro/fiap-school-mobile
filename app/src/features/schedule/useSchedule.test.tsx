import { renderHook, waitFor, act } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import {
  RepositoryProvider,
  type GuardianRepository,
  type ScheduleDay,
} from '../../shared/data';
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
  const firstDays = [{ date: '2025-03-17', lessons: [] }];
  const secondDays = [{ date: '2025-03-18', lessons: [] }];
  let answerFirst: () => void = () => {};
  const getSchedule = (rm: number) =>
    rm === 12567
      ? new Promise<ScheduleDay[]>(resolve => {
          answerFirst = () => resolve(firstDays);
        })
      : Promise.resolve(secondDays);
  const { result, rerender } = await renderSchedule(12567, {
    ...jsonRepository,
    getSchedule,
  });

  await rerender({ studentRm: 12568 });
  await waitFor(() => expect(result.current.state.status).toBe('ready'));
  // A resposta do primeiro aluno chega atrasada, depois da do segundo.
  await act(async () => answerFirst());

  expect(result.current.state).toEqual({ status: 'ready', days: secondDays });
});

test('spec 009, CA-01: refresh busca a agenda de novo e mantém a atual até a resposta chegar', async () => {
  const oldDays = [{ date: '2025-03-17', lessons: [] }];
  const newDays = [{ date: '2025-03-18', lessons: [] }];
  let answer: () => void = () => {};
  const getSchedule = jest
    .fn<ReturnType<GuardianRepository['getSchedule']>, [number]>()
    .mockResolvedValueOnce(oldDays)
    .mockReturnValue(
      new Promise<ScheduleDay[]>(resolve => {
        answer = () => resolve(newDays);
      }),
    );
  const { result } = await renderSchedule(12567, {
    ...jsonRepository,
    getSchedule,
  });
  await waitFor(() => expect(result.current.state.status).toBe('ready'));

  await act(async () => result.current.refresh());

  expect(result.current.refreshing).toBe(true);
  expect(result.current.state).toEqual({ status: 'ready', days: oldDays });
  await act(async () => answer());
  expect(result.current.state).toEqual({ status: 'ready', days: newDays });
  expect(result.current.refreshing).toBe(false);
  expect(getSchedule).toHaveBeenCalledTimes(2);
});
