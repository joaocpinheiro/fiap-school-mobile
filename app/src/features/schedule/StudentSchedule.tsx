import { useMemo } from 'react';
import { ActivityIndicator } from 'react-native';
import { useTheme } from '@shopify/restyle';
import type { ScheduleDay } from '../../shared/data';
import type { Theme } from '../../shared/theme';
import { Box, ErrorState, Text } from '../../shared/ui';
import { toIsoDate } from '../../shared/utils/dates';
import { LessonItem } from './components/LessonItem';
import { pickInitialDay } from './initialDay';
import { useSchedule } from './useSchedule';

type Props = {
  studentRm: number;
};

export function StudentSchedule({ studentRm }: Props) {
  const { colors } = useTheme<Theme>();
  const { state, reload } = useSchedule(studentRm);

  if (state.status === 'loading') {
    return (
      <Box marginTop={80}>
        <ActivityIndicator
          color={colors.primary}
          size="large"
          accessibilityLabel="Carregando as aulas"
        />
      </Box>
    );
  }

  if (state.status === 'error') {
    return (
      <Box marginTop={80}>
        <ErrorState
          message="Não foi possível carregar as aulas. Pode tentar novamente?"
          onRetry={reload}
        />
      </Box>
    );
  }

  if (state.days.length === 0) {
    return (
      <Text textAlign="center" marginTop={80} paddingHorizontal={40}>
        Este aluno ainda não tem aulas cadastradas.
      </Text>
    );
  }

  return <DayLessons days={state.days} />;
}

function DayLessons({ days }: { days: ScheduleDay[] }) {
  // "Hoje" é lido uma vez por tela aberta: não precisa mudar enquanto se olha as aulas.
  const today = useMemo(() => toIsoDate(new Date()), []);
  const date = pickInitialDay(days, today);
  const day = days.find(item => item.date === date);

  return (
    <Box marginTop={24} paddingHorizontal={40} gap={16}>
      {day?.lessons.map(lesson => (
        <LessonItem key={lesson.startTime} lesson={lesson} />
      ))}
    </Box>
  );
}
