import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  ScrollView,
  StyleSheet,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import type { ScheduleDay } from '../../shared/data';
import { theme } from '../../shared/theme';
import { Box, SectionTitle } from '../../shared/ui';
import { formatDayLabel, toIsoDate } from '../../shared/utils/dates';
import { DayList } from './components/DayList';
import { DayTrigger } from './components/DayTrigger';
import { EmptyDay } from './components/EmptyDay';
import { LessonItem } from './components/LessonItem';
import { pickInitialDay } from './initialDay';

// A lista de dias começa 7 abaixo do campo.
const LIST_GAP = 7;

type Props = {
  /** Nunca vazia: sem dias, a tela mostra a mensagem de agenda vazia. */
  days: ScheduleDay[];
};

/** Agenda carregada: escolha do dia e as aulas dele. */
export function ReadySchedule({ days }: Props) {
  // "Hoje" é lido uma vez por tela aberta: não precisa mudar enquanto se olha as aulas.
  const today = useMemo(() => toIsoDate(new Date()), []);
  const [selectedDate, setSelectedDate] = useState(
    () => pickInitialDay(days, today) ?? days[0].date,
  );
  const [open, setOpen] = useState(false);
  const [areaHeight, setAreaHeight] = useState(0);
  const [listTop, setListTop] = useState(0);
  const triggerBottom = useRef(0);
  const scrollOffset = useRef(0);

  // A tela continua montada ao trocar de aba: sem isto, a lista ficaria aberta, escondida,
  // e o botão voltar do Android a fecharia em vez de sair do boletim.
  useFocusEffect(useCallback(() => () => setOpen(false), []));

  useEffect(() => {
    if (!open) {
      return;
    }
    // O botão voltar do Android fecha a lista, em vez de sair da tela.
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setOpen(false);
        return true;
      },
    );
    return () => subscription.remove();
  }, [open]);

  function handleTriggerLayout(event: LayoutChangeEvent) {
    const { y, height } = event.nativeEvent.layout;
    triggerBottom.current = y + height;
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrollOffset.current = event.nativeEvent.contentOffset.y;
  }

  function toggleList() {
    if (!open) {
      // A tela não rola com a lista aberta, então esta posição vale até ela fechar.
      setListTop(triggerBottom.current + LIST_GAP - scrollOffset.current);
    }
    setOpen(current => !current);
  }

  function selectDay(date: string) {
    setSelectedDate(date);
    setOpen(false);
  }

  const day = days.find(item => item.date === selectedDate);

  return (
    <Box
      flex={1}
      onLayout={(event: LayoutChangeEvent) =>
        setAreaHeight(event.nativeEvent.layout.height)
      }
    >
      <ScrollView
        scrollEnabled={!open}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.content}
      >
        <SectionTitle>AGENDA</SectionTitle>
        <DayTrigger
          label={formatDayLabel(selectedDate)}
          open={open}
          onPress={toggleList}
          onLayout={handleTriggerLayout}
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

      {open && (
        <DayList
          days={days}
          selectedDate={selectedDate}
          top={listTop}
          maxHeight={Math.max(areaHeight - listTop, 0)}
          onSelect={selectDay}
          onDismiss={() => setOpen(false)}
        />
      )}
    </Box>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: theme.spacing[32] },
});
