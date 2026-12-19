import type { ScheduleDay } from '../../shared/data';
import { pickInitialDay } from './initialDay';

const lesson = { startTime: '07:15', endTime: '08:00', subject: 'Arte' };
const days: ScheduleDay[] = [
  { date: '2025-03-16', lessons: [] },
  { date: '2025-03-17', lessons: [lesson] },
  { date: '2025-03-18', lessons: [lesson] },
  { date: '2025-03-22', lessons: [] },
];

test('CA-02: abre em hoje quando hoje está na agenda', () => {
  expect(pickInitialDay(days, '2025-03-18')).toBe('2025-03-18');
});

test('CA-02: hoje sem aulas, mas na agenda, ainda abre em hoje', () => {
  expect(pickInitialDay(days, '2025-03-22')).toBe('2025-03-22');
});

test('CA-02: hoje fora da agenda abre no primeiro dia com aulas', () => {
  expect(pickInitialDay(days, '2026-12-19')).toBe('2025-03-17');
});

test('sem nenhum dia com aulas, abre no primeiro dia', () => {
  expect(pickInitialDay([days[0], days[3]], '2026-12-19')).toBe('2025-03-16');
});

test('CA-09: agenda vazia não tem dia para abrir', () => {
  expect(pickInitialDay([], '2026-12-19')).toBeNull();
});
