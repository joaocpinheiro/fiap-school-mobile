import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useAsyncData } from './useAsyncData';

/** Uma busca que só termina quando o teste manda. */
function deferred<T>() {
  let resolve: (value: T) => void = () => {};
  const promise = new Promise<T>(res => {
    resolve = res;
  });
  return { promise, resolve };
}

test('carrega até a resposta chegar e entrega o dado', async () => {
  const gate = deferred<string>();
  const load = () => gate.promise;
  const { result } = await renderHook(() => useAsyncData(load));
  expect(result.current.state).toEqual({ status: 'loading' });

  await act(async () => gate.resolve('dado'));

  expect(result.current.state).toEqual({ status: 'ready', data: 'dado' });
});

test('falha vira erro, e reload busca de novo', async () => {
  const load = jest
    .fn<Promise<string>, []>()
    .mockRejectedValueOnce(new Error('indisponível'))
    .mockResolvedValue('dado');
  const { result } = await renderHook(() => useAsyncData(load));

  await waitFor(() => expect(result.current.state.status).toBe('error'));
  await act(async () => result.current.reload());

  await waitFor(() =>
    expect(result.current.state).toEqual({ status: 'ready', data: 'dado' }),
  );
  expect(load).toHaveBeenCalledTimes(2);
});

test('reload volta a "carregando" enquanto busca de novo', async () => {
  const gate = deferred<string>();
  const load = jest
    .fn<Promise<string>, []>()
    .mockRejectedValueOnce(new Error('indisponível'))
    .mockReturnValue(gate.promise);
  const { result } = await renderHook(() => useAsyncData(load));
  await waitFor(() => expect(result.current.state.status).toBe('error'));

  await act(async () => result.current.reload());

  expect(result.current.state).toEqual({ status: 'loading' });
});

test('quando a busca muda, descarta a resposta atrasada da antiga', async () => {
  const first = deferred<string>();
  const loadFirst = () => first.promise;
  const loadSecond = () => Promise.resolve('segundo');
  const { result, rerender } = await renderHook<
    ReturnType<typeof useAsyncData<string>>,
    { load: () => Promise<string> }
  >(({ load }) => useAsyncData(load), { initialProps: { load: loadFirst } });

  await rerender({ load: loadSecond });
  await waitFor(() => expect(result.current.state.status).toBe('ready'));
  // A resposta da primeira busca chega atrasada, depois da segunda.
  await act(async () => first.resolve('primeiro'));

  expect(result.current.state).toEqual({ status: 'ready', data: 'segundo' });
});

// Spec 009: puxar para atualizar. O refresh busca de novo sem tirar da tela o que já está nela.

test('spec 009, CA-01: refresh mantém o dado na tela até a resposta chegar e então troca', async () => {
  const gate = deferred<string>();
  const load = jest
    .fn<Promise<string>, []>()
    .mockResolvedValueOnce('antigo')
    .mockReturnValue(gate.promise);
  const { result } = await renderHook(() => useAsyncData(load));
  await waitFor(() => expect(result.current.state.status).toBe('ready'));

  await act(async () => result.current.refresh());

  expect(result.current.refreshing).toBe(true);
  expect(result.current.state).toEqual({ status: 'ready', data: 'antigo' });

  await act(async () => gate.resolve('novo'));

  expect(result.current.refreshing).toBe(false);
  expect(result.current.state).toEqual({ status: 'ready', data: 'novo' });
});

test('spec 009, CA-04: falha no refresh mantém o dado e avisa; o próximo que der certo tira o aviso', async () => {
  const load = jest
    .fn<Promise<string>, []>()
    .mockResolvedValueOnce('antigo')
    .mockRejectedValueOnce(new Error('sem internet'))
    .mockResolvedValue('novo');
  const { result } = await renderHook(() => useAsyncData(load));
  await waitFor(() => expect(result.current.state.status).toBe('ready'));
  expect(result.current.refreshFailed).toBe(false);

  await act(async () => result.current.refresh());

  expect(result.current.refreshing).toBe(false);
  expect(result.current.refreshFailed).toBe(true);
  expect(result.current.state).toEqual({ status: 'ready', data: 'antigo' });

  await act(async () => result.current.refresh());

  expect(result.current.refreshFailed).toBe(false);
  expect(result.current.state).toEqual({ status: 'ready', data: 'novo' });
});

test('spec 009, CA-05: refresh depois do erro busca de novo sem voltar a "carregando"', async () => {
  const gate = deferred<string>();
  const load = jest
    .fn<Promise<string>, []>()
    .mockRejectedValueOnce(new Error('indisponível'))
    .mockReturnValue(gate.promise);
  const { result } = await renderHook(() => useAsyncData(load));
  await waitFor(() => expect(result.current.state.status).toBe('error'));

  await act(async () => result.current.refresh());

  expect(result.current.state).toEqual({ status: 'error' });
  expect(result.current.refreshing).toBe(true);

  await act(async () => gate.resolve('dado'));

  expect(result.current.state).toEqual({ status: 'ready', data: 'dado' });
});

test('spec 009, CA-06: refresh durante a carga ou outra atualização não dispara outra busca', async () => {
  const first = deferred<string>();
  const second = deferred<string>();
  const load = jest
    .fn<Promise<string>, []>()
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise);
  const { result } = await renderHook(() => useAsyncData(load));

  // Durante a primeira carga: o puxar não faz nada.
  await act(async () => result.current.refresh());
  expect(result.current.refreshing).toBe(false);
  expect(load).toHaveBeenCalledTimes(1);

  await act(async () => first.resolve('dado'));
  await act(async () => result.current.refresh());
  // Durante a atualização: puxar de novo não faz nada.
  await act(async () => result.current.refresh());

  expect(load).toHaveBeenCalledTimes(2);
  await act(async () => second.resolve('novo'));
  expect(result.current.state).toEqual({ status: 'ready', data: 'novo' });
});

test('spec 009, CA-07: quando a busca muda durante o refresh, descarta a resposta atrasada e para o indicador', async () => {
  const late = deferred<string>();
  const loadFirst = jest
    .fn<Promise<string>, []>()
    .mockResolvedValueOnce('primeiro')
    .mockReturnValue(late.promise);
  const loadSecond = () => Promise.resolve('segundo');
  const { result, rerender } = await renderHook<
    ReturnType<typeof useAsyncData<string>>,
    { load: () => Promise<string> }
  >(({ load }) => useAsyncData(load), { initialProps: { load: loadFirst } });
  await waitFor(() => expect(result.current.state.status).toBe('ready'));
  await act(async () => result.current.refresh());

  await rerender({ load: loadSecond });
  await waitFor(() =>
    expect(result.current.state).toEqual({ status: 'ready', data: 'segundo' }),
  );
  expect(result.current.refreshing).toBe(false);
  // A atualização do primeiro chega atrasada, depois da troca.
  await act(async () => late.resolve('atrasado'));

  expect(result.current.state).toEqual({ status: 'ready', data: 'segundo' });
});

test('spec 009: "tentar de novo" (reload) tira o aviso de falha na atualização', async () => {
  const load = jest
    .fn<Promise<string>, []>()
    .mockResolvedValueOnce('antigo')
    .mockRejectedValueOnce(new Error('sem internet'))
    .mockResolvedValue('novo');
  const { result } = await renderHook(() => useAsyncData(load));
  await waitFor(() => expect(result.current.state.status).toBe('ready'));
  await act(async () => result.current.refresh());
  expect(result.current.refreshFailed).toBe(true);

  await act(async () => result.current.reload());

  await waitFor(() =>
    expect(result.current.state).toEqual({ status: 'ready', data: 'novo' }),
  );
  expect(result.current.refreshFailed).toBe(false);
});
