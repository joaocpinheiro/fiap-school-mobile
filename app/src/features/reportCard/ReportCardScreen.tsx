import { useSession } from '../../shared/session';
import { Box, EmptyMessage, SectionTitle } from '../../shared/ui';
import { StudentReportCard } from './StudentReportCard';

export function ReportCardScreen() {
  const { session } = useSession();
  const student = session.status === 'signedIn' ? session.student : null;

  if (!student) {
    return (
      <Box flex={1} backgroundColor="background">
        <SectionTitle>BOLETIM</SectionTitle>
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
      <StudentReportCard key={student.rm} studentRm={student.rm} />
    </Box>
  );
}
