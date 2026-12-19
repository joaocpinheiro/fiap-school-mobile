import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { Term } from '../../../shared/data';
import { theme } from '../../../shared/theme';
import { Box, Text, TurnArrow } from '../../../shared/ui';
import { formatTermTitle } from '../format';
import { SubjectRow } from './SubjectRow';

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
        <Box marginTop={6} marginBottom={7}>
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
        </Box>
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
  arrow: {
    position: 'absolute',
    right: theme.spacing[12],
    top: (90 - 14) / 2,
  },
});
