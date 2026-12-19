import { ScrollView, StyleSheet } from 'react-native';
import { useSession } from '../../shared/session';
import { theme } from '../../shared/theme';
import { Box, Text } from '../../shared/ui';
import { StudentSchedule } from './StudentSchedule';

export function ScheduleScreen() {
  const { session } = useSession();
  const student = session.status === 'signedIn' ? session.student : null;

  return (
    <Box flex={1} backgroundColor="background">
      {/* Em telas menores a lista passa do rodapé: tudo rola junto, do título à última aula. */}
      <ScrollView contentContainerStyle={styles.content}>
        <Text
          variant="sectionTitle"
          accessibilityRole="header"
          textAlign="center"
          marginTop={64}
        >
          AGENDA
        </Text>

        {student ? (
          // A chave faz a tela recomeçar quando o aluno muda (spec 005).
          <StudentSchedule key={student.rm} studentRm={student.rm} />
        ) : (
          <Text textAlign="center" marginTop={80} paddingHorizontal={40}>
            Este responsável ainda não tem alunos vinculados.
          </Text>
        )}
      </ScrollView>
    </Box>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: theme.spacing[32] },
});
