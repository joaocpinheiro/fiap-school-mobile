import type { SubjectGrade } from '../../../shared/data';
import { Box, Text } from '../../../shared/ui';

type Props = {
  subject: SubjectGrade;
};

/** Uma disciplina do trimestre: só o nome, em linhas de 37 de altura. */
export function SubjectRow({ subject }: Props) {
  return (
    <Box minHeight={37} justifyContent="center" paddingHorizontal={12}>
      <Text variant="compact" textTransform="uppercase">
        {subject.subject}
      </Text>
    </Box>
  );
}
