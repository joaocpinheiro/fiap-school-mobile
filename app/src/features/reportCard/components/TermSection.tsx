import { useTheme } from '@shopify/restyle';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import type { Term } from '../../../shared/data';
import { theme, type Theme } from '../../../shared/theme';
import { Box, Text, TurnArrow } from '../../../shared/ui';
import { formatTermTitle } from '../format';
import { SubjectRow } from './SubjectRow';

const FADE_IN_MS = 200;
const FADE_OUT_MS = 120;

type Props = {
  term: Term;
};

/** Um trimestre: o cabeçalho abre e fecha a lista de disciplinas. */
export function TermSection({ term }: Props) {
  const { colors } = useTheme<Theme>();
  const [open, setOpen] = useState(false);
  const title = formatTermTitle(term.number);

  return (
    <Box>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(current => !current)}
        style={[styles.header, { backgroundColor: colors.card }]}
      >
        <Text variant="termTitle" flex={1}>
          {title}
        </Text>
        <TurnArrow open={open} />
      </Pressable>

      {open && (
        <Animated.View
          entering={FadeIn.duration(FADE_IN_MS)}
          exiting={FadeOut.duration(FADE_OUT_MS)}
          style={styles.subjects}
        >
          {term.subjects.length === 0 ? (
            <Text variant="compact" paddingHorizontal={12} paddingVertical={11}>
              Nenhuma disciplina neste trimestre.
            </Text>
          ) : (
            term.subjects.map((subject, index) => (
              <SubjectRow
                key={`${index}-${subject.subject}`}
                subject={subject}
              />
            ))
          )}
        </Animated.View>
      )}
    </Box>
  );
}

const styles = StyleSheet.create({
  // 90 de altura, com o título no meio e a seta (14) a 12 da borda direita.
  header: {
    minHeight: 90,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[12],
    paddingHorizontal: theme.spacing[12],
    borderRadius: theme.borderRadii[8],
  },
  subjects: {
    marginTop: theme.spacing[6],
    marginBottom: theme.spacing[7],
  },
});
