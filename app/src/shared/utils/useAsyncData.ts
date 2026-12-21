import { useCallback, useEffect, useRef, useState } from 'react';

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: T };

/**
 * Busca um dado e avisa em que passo está. `load` precisa ser estável (`useCallback`): quando
 * ele muda, a busca recomeça. A resposta de uma busca antiga (outro aluno, ou outra tentativa)
 * é descartada.
 *
 * - `reload` (tentar de novo) volta para "carregando" e busca de novo.
 * - `refresh` (puxar para atualizar) busca de novo sem tirar da tela o que já está nela.
 *   Se falhar, o dado fica e `refreshFailed` avisa. Não faz nada se já houver uma busca em
 *   andamento.
 */
export function useAsyncData<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [refreshFailed, setRefreshFailed] = useState(false);
  // Bilhete da busca mais recente: só ela pode mudar a tela.
  const latest = useRef<object | null>(null);
  // Há uma busca em andamento (carga ou atualização).
  const busy = useRef(false);

  useEffect(() => {
    const ticket = {};
    latest.current = ticket;
    busy.current = true;
    setState({ status: 'loading' });
    setRefreshing(false);
    setRefreshFailed(false);

    load().then(
      data => {
        if (latest.current !== ticket) return;
        busy.current = false;
        setState({ status: 'ready', data });
      },
      () => {
        if (latest.current !== ticket) return;
        busy.current = false;
        setState({ status: 'error' });
      },
    );

    return () => {
      // Descarta a resposta desta busca e de uma atualização que esteja em andamento.
      latest.current = null;
      busy.current = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt(count => count + 1), []);

  const refresh = useCallback(() => {
    if (busy.current) return;
    const ticket = {};
    latest.current = ticket;
    busy.current = true;
    setRefreshing(true);

    load().then(
      data => {
        if (latest.current !== ticket) return;
        busy.current = false;
        setState({ status: 'ready', data });
        setRefreshFailed(false);
        setRefreshing(false);
      },
      () => {
        if (latest.current !== ticket) return;
        busy.current = false;
        setRefreshFailed(true);
        setRefreshing(false);
      },
    );
  }, [load]);

  return { state, reload, refresh, refreshing, refreshFailed };
}
