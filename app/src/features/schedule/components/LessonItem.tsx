import Animated, { FadeInDown } from 'react-native-reanimated';
import type { Lesson } from '../../../shared/data';
import { Box, Text } from '../../../shared/ui';

const STEP_MS = 60;
const ENTER_MS = 300;

type Props = {
  lesson: Lesson;
  /** Posição na lista: cada aula entra um instante depois da anterior. */
  index: number;
};

/** Uma aula: o horário, com o marcador, e a disciplina logo abaixo. */
export function LessonItem({ lesson, index }: Props) {
  return (
    <Animated.View
      entering={FadeInDown.delay(index * STEP_MS).duration(ENTER_MS)}
      accessible
      accessibilityLabel={`${lesson.subject}, das ${lesson.startTime} às ${lesson.endTime}`}
    >
      <Box paddingLeft={16}>
        {/* Círculo vazado de 6, alinhado ao meio da primeira linha do horário (15 de altura). */}
        <Box
          position="absolute"
          left={0}
          top={5}
          width={6}
          height={6}
          borderRadius={3}
          borderWidth={1}
          borderColor="bullet"
        />
        <Text variant="caption">{`${lesson.startTime} - ${lesson.endTime}`}</Text>
        <Text variant="lessonSubject" marginTop={8}>
          {lesson.subject}
        </Text>
      </Box>
    </Animated.View>
  );
}
