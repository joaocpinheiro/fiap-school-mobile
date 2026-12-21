import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { ScheduleDay } from '../../shared/data';
import { theme } from '../../shared/theme';
import {
  Box,
  DropdownList,
  DropdownTrigger,
  RefreshFailedMessage,
  SectionTitle,
  useDropdown,
  useRefreshControl,
} from '../../shared/ui';
import { formatDayLabel, toIsoDate } from '../../shared/utils/dates';
import { EmptyDay } from './components/EmptyDay';
import { LessonItem } from './components/LessonItem';
import { pickInitialDay } from './initialDay';

type Props = {
  /** Nunca vazia: sem dias, a tela mostra a mensagem de agenda vazia. */
  days: ScheduleDay[];
  /** Puxar para atualizar: a busca está em andamento. */
  refreshing: boolean;
  onRefresh: () => void;
  /** A última atualização falhou: as aulas na tela são as de antes. */
  refreshFailed: boolean;
};

/** Agenda carregada: escolha do dia e as aulas dele. */
export function ReadySchedule({
  days,
  refreshing,
  onRefresh,
  refreshFailed,
}: Props) {
  // "Hoje" é lido uma vez por tela aberta: não precisa mudar enquanto se olha as aulas.
  const today = useMemo(() => toIsoDate(new Date()), []);
  const initialDate = pickInitialDay(days, today) ?? days[0].date;
  const [chosenDate, setChosenDate] = useState(initialDate);
  const dropdown = useDropdown();
  const refreshControl = useRefreshControl({
    refreshing,
    onRefresh,
    enabled: !dropdown.open,
  });

  function selectDay(date: string) {
    setChosenDate(date);
    dropdown.close();
  }

  // Depois de atualizar, o dia escolhido pode não existir mais: volta para o inicial.
  const selectedDate = days.some(item => item.date === chosenDate)
    ? chosenDate
    : initialDate;
  const day = days.find(item => item.date === selectedDate);

  return (
    <Box flex={1} onLayout={dropdown.onAreaLayout}>
      <ScrollView
        {...dropdown.scrollProps}
        testID="schedule-scroll"
        refreshControl={refreshControl}
        contentContainerStyle={styles.content}
      >
        <SectionTitle>AGENDA</SectionTitle>
        {refreshFailed && <RefreshFailedMessage />}
        <DropdownTrigger
          ref={dropdown.triggerRef}
          label={formatDayLabel(selectedDate)}
          accessibilityLabel={`Dia da agenda: ${formatDayLabel(selectedDate)}`}
          open={dropdown.open}
          onPress={dropdown.toggle}
          onLayout={dropdown.onTriggerLayout}
          marginTop={32}
          inset={24}
          padding={16}
        />

        {day && day.lessons.length > 0 ? (
          // A chave refaz a entrada das aulas a cada dia escolhido.
          <Box
            key={selectedDate}
            marginTop={24}
            paddingHorizontal={40}
            gap={16}
          >
            {day.lessons.map((lesson, index) => (
              <LessonItem
                key={`${index}-${lesson.startTime}`}
                lesson={lesson}
                index={index}
              />
            ))}
          </Box>
        ) : (
          <EmptyDay />
        )}
      </ScrollView>

      {dropdown.open && (
        <DropdownList
          testID="day-list"
          options={days.map(item => ({
            key: item.date,
            label: formatDayLabel(item.date),
          }))}
          selectedKey={selectedDate}
          top={dropdown.listTop}
          maxHeight={dropdown.listMaxHeight}
          inset={24}
          rowPadding={16}
          endPadding={12}
          dismissLabel="Fechar a lista de dias"
          onSelect={selectDay}
          onDismiss={dropdown.close}
        />
      )}
    </Box>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: theme.spacing[32] },
});
