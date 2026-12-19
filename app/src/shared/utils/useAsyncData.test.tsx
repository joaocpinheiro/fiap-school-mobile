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
