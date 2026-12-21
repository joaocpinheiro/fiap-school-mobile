import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { RepositoryProvider, type GuardianRepository } from '../../shared/data';
import { createJsonGuardianRepository } from '../../shared/data/guardianRepository';
import guardians from '../../shared/data/guardians.json';
import { useReportCards } from './useReportCards';

const jsonRepository = createJsonGuardianRepository(guardians, 0);

function renderReportCards(rm: number, repository: GuardianRepository) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <RepositoryProvider repository={repository}>{children}</RepositoryProvider>
  );
  return renderHook(() => useReportCards(rm), { wrapper });
}

test('CA-08: carrega até a resposta chegar e termina com os boletins do aluno', async () => {
  let release: () => void = () => {};
  const gate = new Promise<void>(resolve => {
    release = resolve;
  });
  const { result } = await renderReportCards(12567, {
    ...jsonRepository,
    getReportCards: async rm => {
      await gate;
      return jsonRepository.getReportCards(rm);
    },
  });
  expect(result.current.state.status).toBe('loading');

  await act(async () => release());

  await waitFor(() => expect(result.current.state.status).toBe('ready'));
  expect(result.current.state).toMatchObject({
    cards: [{ year: 2025 }, { year: 2024 }],
  });
});

test('CA-09: falha vira erro, e reload busca de novo', async () => {
  const getReportCards = jest
    .fn<ReturnType<GuardianRepository['getReportCards']>, [number]>()
    .mockRejectedValueOnce(new Error('indisponível'))
    .mockResolvedValue([]);
  const { result } = await renderReportCards(12567, {
    ...jsonRepository,
    getReportCards,
  });

  await waitFor(() => expect(result.current.state.status).toBe('error'));
  await act(async () => result.current.reload());

  await waitFor(() => expect(result.current.state.status).toBe('ready'));
  expect(getReportCards).toHaveBeenCalledTimes(2);
});

test('spec 009, CA-02 e CA-04: refresh busca o boletim de novo e, se falhar, mantém o atual e avisa', async () => {
  const cards = await jsonRepository.getReportCards(12567);
  const getReportCards = jest
    .fn<ReturnType<GuardianRepository['getReportCards']>, [number]>()
    .mockResolvedValueOnce(cards)
    .mockRejectedValueOnce(new Error('sem internet'));
  const { result } = await renderReportCards(12567, {
    ...jsonRepository,
    getReportCards,
  });
  await waitFor(() => expect(result.current.state.status).toBe('ready'));

  await act(async () => result.current.refresh());

  expect(getReportCards).toHaveBeenCalledTimes(2);
  expect(result.current.refreshing).toBe(false);
  expect(result.current.refreshFailed).toBe(true);
  expect(result.current.state).toEqual({ status: 'ready', cards });
});
