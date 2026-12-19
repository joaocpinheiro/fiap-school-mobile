import { useSession } from '../../shared/session';
import { Box, SectionTitle, Text } from '../../shared/ui';
import { StudentReportCard } from './StudentReportCard';

export function ReportCardScreen() {
  const { session } = useSession();
  const student = session.status === 'signedIn' ? session.student : null;

  if (!student) {
    return (
      <Box flex={1} backgroundColor="background">
        <SectionTitle>BOLETIM</SectionTitle>
        <Text textAlign="center" marginTop={80} paddingHorizontal={40}>
          Este responsável ainda não tem alunos vinculados.
        </Text>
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
