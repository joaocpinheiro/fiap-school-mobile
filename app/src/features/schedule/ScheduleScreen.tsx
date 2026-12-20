import { useSession } from '../../shared/session';
import { Box, EmptyMessage, SectionTitle } from '../../shared/ui';
import { StudentSchedule } from './StudentSchedule';

export function ScheduleScreen() {
  const { session } = useSession();
  const student = session.status === 'signedIn' ? session.student : null;

  if (!student) {
    return (
      <Box flex={1} backgroundColor="background">
        <SectionTitle>AGENDA</SectionTitle>
        <Box marginTop={80}>
          <EmptyMessage>
            Este responsável ainda não tem alunos vinculados.
          </EmptyMessage>
        </Box>
      </Box>
    );
  }

  return (
    <Box flex={1} backgroundColor="background">
      {/* A chave faz a tela recomeçar quando o aluno muda (spec 005). */}
      <StudentSchedule key={student.rm} studentRm={student.rm} />
    </Box>
  );
}
