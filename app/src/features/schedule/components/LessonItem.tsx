import type { Lesson } from '../../../shared/data';
import { Box, Text } from '../../../shared/ui';

type Props = {
  lesson: Lesson;
};

/** Uma aula: o horário, com o marcador, e a disciplina logo abaixo. */
export function LessonItem({ lesson }: Props) {
  return (
    <Box
      paddingLeft={16}
      accessible
      accessibilityLabel={`${lesson.subject}, das ${lesson.startTime} às ${lesson.endTime}`}
    >
      {/* Círculo vazado de 6, alinhado ao meio da primeira linha do horário (15 de altura). */}
      <Box
        position="absolute"
        left={0}
        top={5}
        width={6}
        height={6}
        borderRadius={3}
        borderWidth={1}
        borderColor="text"
      />
      <Text variant="caption">{`${lesson.startTime} - ${lesson.endTime}`}</Text>
      <Text variant="lessonSubject" marginTop={8}>
        {lesson.subject}
      </Text>
    </Box>
  );
}
