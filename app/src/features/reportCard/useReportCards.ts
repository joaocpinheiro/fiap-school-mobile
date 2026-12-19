import { useCallback, useMemo } from 'react';
import { useRepository, type ReportCard } from '../../shared/data';
import { useAsyncData } from '../../shared/utils/useAsyncData';

export type ReportCardsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; cards: ReportCard[] };

/** Busca os boletins do aluno e avisa em que passo está. `reload` tenta de novo depois de um erro. */
export function useReportCards(studentRm: number) {
  const repository = useRepository();
  const load = useCallback(
    () => repository.getReportCards(studentRm),
    [repository, studentRm],
  );
  const { state, reload } = useAsyncData(load);

  const reportCards = useMemo<ReportCardsState>(
    () =>
      state.status === 'ready' ? { status: 'ready', cards: state.data } : state,
    [state],
  );

  return { state: reportCards, reload };
}
