import { useTheme } from '@shopify/restyle';
import { useEffect } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { Theme } from '../theme';
import { ArrowDownIcon } from './icons';

const SIZE = 14;
const TURN_MS = 200;

type Props = {
  /** Aberto: a seta aponta para cima. */
  open: boolean;
};

/** Seta de 14 × 14 que gira ao abrir e ao fechar. Quem a usa decide onde ela fica. */
export function TurnArrow({ open }: Props) {
  const { colors } = useTheme<Theme>();
  const turn = useSharedValue(open ? 180 : 0);

  useEffect(() => {
    turn.value = withTiming(open ? 180 : 0, { duration: TURN_MS });
  }, [open, turn]);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.value}deg` }],
  }));

  return (
    <Animated.View style={style}>
      <ArrowDownIcon size={SIZE} color={colors.primary} />
    </Animated.View>
  );
}

export const TURN_ARROW_SIZE = SIZE;
