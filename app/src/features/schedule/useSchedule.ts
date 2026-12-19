import { useCallback, useMemo } from 'react';
import { useRepository, type ScheduleDay } from '../../shared/data';
import { useAsyncData } from '../../shared/utils/useAsyncData';

export type ScheduleState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; days: ScheduleDay[] };

/** Busca a agenda do aluno e avisa em que passo está. `reload` tenta de novo depois de um erro. */
export function useSchedule(studentRm: number) {
  const repository = useRepository();
  const load = useCallback(
    () => repository.getSchedule(studentRm),
    [repository, studentRm],
  );
  const { state, reload } = useAsyncData(load);

  const schedule = useMemo<ScheduleState>(
    () =>
      state.status === 'ready' ? { status: 'ready', days: state.data } : state,
    [state],
  );

  return { state: schedule, reload };
}
