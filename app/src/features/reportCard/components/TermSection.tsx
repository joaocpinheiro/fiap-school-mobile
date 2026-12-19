import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import type { Term } from '../../../shared/data';
import { theme } from '../../../shared/theme';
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
  const [open, setOpen] = useState(false);
  const title = formatTermTitle(term.number);

  return (
    <Box>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(current => !current)}
        style={styles.header}
      >
        <Text variant="termTitle">{title}</Text>
        <Box style={styles.arrow}>
          <TurnArrow open={open} />
        </Box>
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
    justifyContent: 'center',
    paddingHorizontal: theme.spacing[12],
    borderRadius: theme.borderRadii[8],
    backgroundColor: theme.colors.card,
  },
  subjects: {
    marginTop: theme.spacing[6],
    marginBottom: theme.spacing[7],
  },
  arrow: {
    position: 'absolute',
    right: theme.spacing[12],
    top: (90 - 14) / 2,
  },
});
