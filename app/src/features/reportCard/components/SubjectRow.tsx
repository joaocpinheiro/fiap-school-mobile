import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from 'react-native-reanimated';
import type { SubjectGrade } from '../../../shared/data';
import { theme } from '../../../shared/theme';
import { Box, Text, TurnArrow } from '../../../shared/ui';
import { formatAbsences, formatGrade } from '../format';

const FADE_IN_MS = 200;
const FADE_OUT_MS = 120;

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
    <Animated.View layout={LinearTransition}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={subject.subject}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(current => !current)}
        style={styles.header}
      >
        <Text variant="compact" textTransform="uppercase" flex={1}>
          {subject.subject}
        </Text>
        <TurnArrow open={open} />
      </Pressable>

      {open && (
        // Os valores estão em dois textos; o leitor de tela lê a frase inteira de uma vez.
        <Animated.View
          accessible
          entering={FadeIn.duration(FADE_IN_MS)}
          exiting={FadeOut.duration(FADE_OUT_MS)}
          accessibilityLabel={spokenSummary(subject)}
          style={styles.details}
        >
          <Detail label="Nota:" value={formatGrade(subject.grade)} />
          <Detail label="Faltas:" value={formatAbsences(subject.absences)} />
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // 37 de altura (11 + 15 do texto + 11), com a seta a 12 da borda. Nome longo ou fonte grande
  // quebra a linha antes da seta, e a linha cresce.
  // Desvio aprovado: 37 de altura de toque, abaixo dos 44 do AGENTS.md, por ser o passo do Figma.
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[12],
    paddingVertical: theme.spacing[11],
    paddingHorizontal: theme.spacing[12],
  },
  // Medido no Figma: "Nota" a 25 do nome (1 acima do fim da linha de 37), 4 entre as duas linhas
  // e 7 antes da próxima disciplina. Tudo soma 77.
  details: {
    marginTop: -1,
    paddingHorizontal: theme.spacing[12],
    paddingBottom: theme.spacing[7],
    gap: theme.spacing[4],
  },
});
