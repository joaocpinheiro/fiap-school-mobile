import {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const STEP_MS = 60;
const OFFSETS = [-10, 10, -6, 6, 0];

/**
 * Tremor horizontal curto, para reforçar um erro.
 * Com "reduzir movimento" ligado no sistema, o Reanimated pula direto para o fim (posição 0).
 */
export function useShake() {
  const offset = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

  function shake() {
    offset.value = withSequence(
      ...OFFSETS.map(value => withTiming(value, { duration: STEP_MS })),
    );
  }

  return { shakeStyle, shake };
}
