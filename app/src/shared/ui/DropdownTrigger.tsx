import { useTheme } from '@shopify/restyle';
import {
  Pressable,
  StyleSheet,
  View,
  type HostInstance,
  type LayoutChangeEvent,
} from 'react-native';
import type { Ref } from 'react';
import { maxFontScale, theme, type Theme } from '../theme';
import { Text } from './base';
import { TURN_ARROW_SIZE, TurnArrow } from './TurnArrow';

const HEIGHT = 45;

type Spacing = keyof typeof theme.spacing;

type Props = {
  /** Para o leitor de tela voltar a este campo quando a lista fecha. */
  ref?: Ref<HostInstance>;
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
  /** Margem interna: o texto e a seta ficam a esta distância da borda. */
  padding: Spacing;
};

/** Campo que mostra a escolha atual e abre a lista. A seta gira ao abrir e ao fechar. */
export function DropdownTrigger({
  ref,
  label,
  accessibilityLabel,
  open,
  onPress,
  onLayout,
  marginTop,
  inset,
  padding,
}: Props) {
  const { colors } = useTheme<Theme>();

  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ expanded: open }}
      onPress={onPress}
      onLayout={onLayout}
      style={[
        styles.trigger,
        {
          backgroundColor: colors.surface,
          marginTop: theme.spacing[marginTop],
          marginHorizontal: theme.spacing[inset],
          paddingHorizontal: theme.spacing[padding],
        },
      ]}
    >
      <Text maxFontSizeMultiplier={maxFontScale} style={styles.label}>
        {label}
      </Text>
      <View style={[styles.arrow, { right: theme.spacing[padding] }]}>
        <TurnArrow open={open} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 45 de altura, com o texto (20) a 13 do topo, e a seta (14) no meio da altura. O espaço de baixo
  // só conta quando o texto quebra em duas linhas (fonte grande em tela estreita).
  trigger: {
    minHeight: HEIGHT,
    paddingTop: theme.spacing[13],
    paddingBottom: theme.spacing[8],
    borderRadius: theme.borderRadii[8],
  },
  // Para o texto longo quebrar antes da seta.
  label: { marginRight: TURN_ARROW_SIZE + theme.spacing[8] },
  arrow: {
    position: 'absolute',
    top: (HEIGHT - TURN_ARROW_SIZE) / 2,
  },
});
