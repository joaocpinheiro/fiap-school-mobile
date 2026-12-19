import { Pressable, ScrollView, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import type { ScheduleDay } from '../../../shared/data';
import { maxFontScale, theme } from '../../../shared/theme';
import { Text } from '../../../shared/ui';
import { formatDayLabel } from '../../../shared/utils/dates';

const ENTER_MS = 150;
const EXIT_MS = 100;

type Props = {
  days: ScheduleDay[];
  selectedDate: string;
  /** Distância do topo da área da tela, onde a lista começa. */
  top: number;
  /** Em telas pequenas a lista não passa do rodapé: o que sobra rola dentro dela. */
  maxHeight: number;
  onSelect: (date: string) => void;
  onDismiss: () => void;
};

/**
 * Lista de dias, aberta por cima do conteúdo. Fica fora da área rolável porque, no Android,
 * toques fora dos limites do componente pai são ignorados.
 */
export function DayList({
  days,
  selectedDate,
  top,
  maxHeight,
  onSelect,
  onDismiss,
}: Props) {
  return (
    <>
      {/* Toque fora da lista fecha sem trocar o dia. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Fechar a lista de dias"
        onPress={onDismiss}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View
        testID="day-list"
        entering={FadeIn.duration(ENTER_MS)}
        exiting={FadeOut.duration(EXIT_MS)}
        style={[styles.panel, { top, maxHeight }]}
      >
        <ScrollView
          contentContainerStyle={styles.rows}
          showsVerticalScrollIndicator={false}
        >
          {days.map(day => (
            <Pressable
              key={day.date}
              accessibilityRole="button"
              accessibilityState={{ selected: day.date === selectedDate }}
              onPress={() => onSelect(day.date)}
              style={styles.row}
            >
              <Text maxFontSizeMultiplier={maxFontScale}>
                {formatDayLabel(day.date)}
              </Text>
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
    left: theme.spacing[24],
    right: theme.spacing[24],
    borderRadius: theme.borderRadii[8],
    backgroundColor: theme.colors.surface,
    overflow: 'hidden',
  },
  // Primeiro texto a 16 do topo (8 + 8 da linha), e 7 linhas de 36 somam os 272 do Figma.
  // Desvio aprovado: 36 de altura de toque, abaixo dos 44 do AGENTS.md, por ser o passo do Figma.
  rows: {
    paddingTop: theme.spacing[8],
    paddingBottom: theme.spacing[12],
  },
  row: {
    minHeight: 36,
    paddingHorizontal: theme.spacing[16],
    paddingVertical: theme.spacing[8],
  },
});
