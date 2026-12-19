import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { SubjectGrade } from '../../../shared/data';
import { theme } from '../../../shared/theme';
import { Box, Text, TurnArrow } from '../../../shared/ui';
import { formatAbsences, formatGrade } from '../format';

type Props = {
  subject: SubjectGrade;
};

/** Frase única para o leitor de tela: "Língua Portuguesa: nota 9,5, faltas 0". */
function spokenSummary({ subject, grade, absences }: SubjectGrade): string {
  const gradeText =
    grade === null ? 'ainda sem nota' : `nota ${formatGrade(grade)}`;
  const absencesText =
    absences === null ? 'faltas ainda não lançadas' : `faltas ${absences}`;
  return `${subject}: ${gradeText}, ${absencesText}`;
}

/** Uma linha de dado, como "Nota:   9,5". */
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <Box flexDirection="row" gap={12}>
      <Text variant="compact">{label}</Text>
      <Text variant="compact">{value}</Text>
    </Box>
  );
}

/** Uma disciplina do trimestre: o nome abre e fecha a nota e as faltas. */
export function SubjectRow({ subject }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Box>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={subject.subject}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(current => !current)}
        style={styles.header}
      >
        <Text variant="compact" textTransform="uppercase">
          {subject.subject}
        </Text>
        <Box style={styles.arrow}>
          <TurnArrow open={open} />
        </Box>
      </Pressable>

      {open && (
        // Os valores estão em dois textos; o leitor de tela lê a frase inteira de uma vez.
        <Box
          accessible
          accessibilityLabel={spokenSummary(subject)}
          paddingHorizontal={12}
          paddingBottom={7}
          gap={3}
        >
          <Detail label="Nota:" value={formatGrade(subject.grade)} />
          <Detail label="Faltas:" value={formatAbsences(subject.absences)} />
        </Box>
      )}
    </Box>
  );
}

// Linha de 37, com o nome no meio e a seta (14) a 12 da borda direita.
const ROW_HEIGHT = 37;

const styles = StyleSheet.create({
  header: {
    minHeight: ROW_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing[12],
  },
  arrow: {
    position: 'absolute',
    right: theme.spacing[12],
    top: (ROW_HEIGHT - 14) / 2,
  },
});
