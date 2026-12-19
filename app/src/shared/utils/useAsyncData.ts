import { useCallback, useEffect, useState } from 'react';

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: T };

/**
 * Busca um dado e avisa em que passo está. `load` precisa ser estável (`useCallback`): quando
 * ele muda, a busca recomeça. `reload` tenta de novo depois de um erro. A resposta de uma busca
 * antiga (outro aluno, ou outra tentativa) é descartada.
 */
export function useAsyncData<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });

    load().then(
      data => active && setState({ status: 'ready', data }),
      () => active && setState({ status: 'error' }),
    );

    return () => {
      active = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt(count => count + 1), []);

  return { state, reload };
}
