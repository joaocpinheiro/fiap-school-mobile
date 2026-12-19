import { useTheme } from '@shopify/restyle';
import { useEffect } from 'react';
import { Pressable, StyleSheet, type LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { maxFontScale, theme, type Theme } from '../../../shared/theme';
import { ArrowDownIcon, Text } from '../../../shared/ui';

const ARROW_SIZE = 14;
const TURN_MS = 200;

type Props = {
  label: string;
  open: boolean;
  onPress: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
};

/** Campo que mostra o dia escolhido e abre a lista de dias. A seta gira ao abrir e ao fechar. */
export function DayTrigger({ label, open, onPress, onLayout }: Props) {
  const { colors } = useTheme<Theme>();
  const turn = useSharedValue(open ? 180 : 0);

  useEffect(() => {
    turn.value = withTiming(open ? 180 : 0, { duration: TURN_MS });
  }, [open, turn]);

  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.value}deg` }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Dia da agenda: ${label}`}
      accessibilityState={{ expanded: open }}
      onPress={onPress}
      onLayout={onLayout}
      style={styles.trigger}
    >
      <Text maxFontSizeMultiplier={maxFontScale}>{label}</Text>
      <Animated.View style={[styles.arrow, arrowStyle]}>
        <ArrowDownIcon size={ARROW_SIZE} color={colors.primary} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 45 de altura, com o texto (20) a 13 do topo, e a seta (14) no meio da altura.
  trigger: {
    marginTop: theme.spacing[32],
    marginHorizontal: theme.spacing[24],
    minHeight: 45,
    paddingTop: theme.spacing[13],
    paddingHorizontal: theme.spacing[16],
    borderRadius: theme.borderRadii[8],
    backgroundColor: theme.colors.surface,
  },
  arrow: {
    position: 'absolute',
    right: theme.spacing[16],
    top: (45 - ARROW_SIZE) / 2,
  },
});
