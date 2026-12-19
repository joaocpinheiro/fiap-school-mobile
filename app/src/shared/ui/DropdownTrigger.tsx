import { useTheme } from '@shopify/restyle';
import { useEffect } from 'react';
import { Pressable, StyleSheet, type LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { maxFontScale, theme, type Theme } from '../theme';
import { Text } from './base';
import { ArrowDownIcon } from './icons';

const ARROW_SIZE = 14;
const TURN_MS = 200;
const HEIGHT = 45;

type Spacing = keyof typeof theme.spacing;

type Props = {
  /** O que está escolhido, escrito no campo. */
  label: string;
  /** Nome para o leitor de tela, que diz também para que serve o campo. */
  accessibilityLabel: string;
  open: boolean;
  onPress: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
  /** Espaço acima do campo. */
  marginTop: Spacing;
  /** Espaço dos dois lados. A lista usa o mesmo valor, para ficar alinhada ao campo. */
  inset: Spacing;
};

/** Campo que mostra a escolha atual e abre a lista. A seta gira ao abrir e ao fechar. */
export function DropdownTrigger({
  label,
  accessibilityLabel,
  open,
  onPress,
  onLayout,
  marginTop,
  inset,
}: Props) {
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
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ expanded: open }}
      onPress={onPress}
      onLayout={onLayout}
      style={[
        styles.trigger,
        {
          marginTop: theme.spacing[marginTop],
          marginHorizontal: theme.spacing[inset],
        },
      ]}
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
    minHeight: HEIGHT,
    paddingTop: theme.spacing[13],
    paddingHorizontal: theme.spacing[16],
    borderRadius: theme.borderRadii[8],
    backgroundColor: theme.colors.surface,
  },
  arrow: {
    position: 'absolute',
    right: theme.spacing[16],
    top: (HEIGHT - ARROW_SIZE) / 2,
  },
});
