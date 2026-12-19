import type { ScheduleDay } from '../../shared/data';

/**
 * O dia em que a tela abre: hoje, se estiver na agenda; senão, o primeiro dia com aulas,
 * para não abrir numa tela vazia. Sem nenhum dia com aulas, o primeiro da lista.
 */
export function pickInitialDay(
  days: ScheduleDay[],
  today: string,
): string | null {
  return (
    days.find(day => day.date === today)?.date ??
    days.find(day => day.lessons.length > 0)?.date ??
    days[0]?.date ??
    null
  );
}
