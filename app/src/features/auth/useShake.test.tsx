import { act, render, screen } from '@testing-library/react-native';
import { Pressable } from 'react-native';
import Animated, { getAnimatedStyle } from 'react-native-reanimated';
import { useShake } from './useShake';

function Example() {
  const { shakeStyle, shake } = useShake();
  return (
    <>
      <Animated.View testID="fields" style={shakeStyle} />
      <Pressable testID="trigger" onPress={shake} />
    </>
  );
}

// O Reanimated 4.8 exporta esta função com o tipo da versão web, sem argumento nem retorno.
const readAnimatedStyle = getAnimatedStyle as unknown as (
  element: ReturnType<typeof screen.getByTestId>,
) => { transform: [{ translateX: number }] };

function currentOffset(): number {
  return readAnimatedStyle(screen.getByTestId('fields')).transform[0]
    .translateX;
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('CA-04: no erro, os campos tremem e voltam para o lugar', async () => {
  await render(<Example />);
  expect(currentOffset()).toBe(0);

  await act(() => screen.getByTestId('trigger').props.onClick());

  const offsets: number[] = [];
  for (let elapsed = 0; elapsed < 400; elapsed += 16) {
    await act(() => jest.advanceTimersByTime(16));
    offsets.push(currentOffset());
  }

  expect(Math.min(...offsets)).toBeLessThan(-5);
  expect(Math.max(...offsets)).toBeGreaterThan(5);
  expect(offsets.at(-1)).toBe(0);
});
