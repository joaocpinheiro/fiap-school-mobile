import { act, renderHook } from '@testing-library/react-native';
import { useAfterDelay } from './useAfterDelay';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const render = (active: boolean) =>
  renderHook<boolean, { active: boolean }>(
    ({ active: on }) => useAfterDelay(on, 200),
    { initialProps: { active } },
  );

test('só vira verdadeiro depois do tempo', async () => {
  const { result } = await render(true);
  expect(result.current).toBe(false);

  await act(() => jest.advanceTimersByTime(199));
  expect(result.current).toBe(false);

  await act(() => jest.advanceTimersByTime(1));
  expect(result.current).toBe(true);
});

test('se desligar antes do tempo, nunca aparece', async () => {
  const { result, rerender } = await render(true);

  await act(() => jest.advanceTimersByTime(150));
  await rerender({ active: false });
  await act(() => jest.advanceTimersByTime(500));

  expect(result.current).toBe(false);
});

test('ao desligar depois de ter aparecido, some e pode aparecer de novo', async () => {
  const { result, rerender } = await render(true);
  await act(() => jest.advanceTimersByTime(200));
  expect(result.current).toBe(true);

  await rerender({ active: false });
  expect(result.current).toBe(false);

  await rerender({ active: true });
  expect(result.current).toBe(false);
  await act(() => jest.advanceTimersByTime(200));
  expect(result.current).toBe(true);
});
