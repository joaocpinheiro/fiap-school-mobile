import { useTheme } from '@shopify/restyle';
import { useEffect, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  type HostInstance,
} from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { maxFontScale, theme, type Theme } from '../theme';
import { focusForScreenReader } from '../utils/focusForScreenReader';
import { Text } from './base';

const ENTER_MS = 150;
const EXIT_MS = 100;

type Spacing = keyof typeof theme.spacing;

export type DropdownOption = {
  key: string;
  label: string;
};

type Props = {
  options: DropdownOption[];
  selectedKey: string;
  /** Distância do topo da área da tela, onde a lista começa. */
  top: number;
  /** Em telas pequenas a lista não passa do rodapé: o que sobra rola dentro dela. */
  maxHeight: number;
  /** Espaço dos dois lados: o mesmo do campo que abre a lista. */
  inset: Spacing;
  /** Margem interna de cada linha: o texto fica a esta distância da borda da lista. */
  rowPadding: Spacing;
  /** Espaço depois da última opção. */
  endPadding: Spacing;
  /** Nome do toque fora da lista, que fecha sem escolher. */
  dismissLabel: string;
  testID?: string;
  onSelect: (key: string) => void;
  onDismiss: () => void;
};

/**
 * Lista de opções, aberta por cima do conteúdo. Fica fora da área rolável porque, no Android,
 * toques fora dos limites do componente pai são ignorados.
 */
export function DropdownList({
  options,
  selectedKey,
  top,
  maxHeight,
  inset,
  rowPadding,
  endPadding,
  dismissLabel,
  testID,
  onSelect,
  onDismiss,
}: Props) {
  const { colors } = useTheme<Theme>();
  const selectedOption = useRef<HostInstance>(null);

  // O campo que abriu a lista fica escondido do leitor de tela. Sem isto, ele pularia para o alto
  // da tela, e a pessoa teria de procurar a lista.
  useEffect(() => focusForScreenReader(selectedOption.current), []);

  return (
    <>
      {/* Toque fora da lista fecha sem trocar a escolha. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={dismissLabel}
        onPress={onDismiss}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View
        testID={testID}
        entering={FadeIn.duration(ENTER_MS)}
        exiting={FadeOut.duration(EXIT_MS)}
        style={[
          styles.panel,
          {
            backgroundColor: colors.surface,
            top,
            maxHeight,
            left: theme.spacing[inset],
            right: theme.spacing[inset],
          },
        ]}
      >
        <ScrollView
          contentContainerStyle={{
            paddingTop: theme.spacing[8],
            paddingBottom: theme.spacing[endPadding],
          }}
          showsVerticalScrollIndicator={false}
        >
          {options.map(option => (
            <Pressable
              key={option.key}
              ref={option.key === selectedKey ? selectedOption : undefined}
              accessibilityRole="button"
              accessibilityState={{ selected: option.key === selectedKey }}
              onPress={() => onSelect(option.key)}
              style={[
                styles.row,
                { paddingHorizontal: theme.spacing[rowPadding] },
              ]}
            >
              <Text maxFontSizeMultiplier={maxFontScale}>{option.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    borderRadius: theme.borderRadii[8],
    overflow: 'hidden',
  },
  // Primeiro texto a 16 do topo (8 do painel + 8 da linha). O passo de 36 é do Figma.
  // Desvio aprovado: 36 de altura de toque, abaixo dos 44 do AGENTS.md, por ser o passo do Figma.
  row: {
    minHeight: 36,
    paddingVertical: theme.spacing[8],
  },
});
