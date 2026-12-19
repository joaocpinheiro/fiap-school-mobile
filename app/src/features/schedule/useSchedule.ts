import { useCallback, useEffect, useState } from 'react';
import { useRepository, type ScheduleDay } from '../../shared/data';

export type ScheduleState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; days: ScheduleDay[] };

/** Busca a agenda do aluno e avisa em que passo está. `reload` tenta de novo depois de um erro. */
export function useSchedule(studentRm: number) {
  const repository = useRepository();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ScheduleState>({ status: 'loading' });

  useEffect(() => {
    // Resposta de uma busca antiga (outro aluno, ou outra tentativa) é descartada.
    let active = true;
    setState({ status: 'loading' });

    repository.getSchedule(studentRm).then(
      days => active && setState({ status: 'ready', days }),
      () => active && setState({ status: 'error' }),
    );

    return () => {
      active = false;
    };
  }, [repository, studentRm, attempt]);

  const reload = useCallback(() => setAttempt(count => count + 1), []);

  return { state, reload };
}
