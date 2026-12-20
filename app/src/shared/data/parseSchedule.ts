import type { Lesson, ScheduleDay } from './models';
import { findStudent } from './findStudent';
import {
  asArray,
  asObject,
  assertUnique,
  getString,
  InvalidDataError,
} from './rawData';
import { parseIsoDate } from '../utils/dates';

const TIME_RANGE = /^(\d{2}):(\d{2}) - (\d{2}):(\d{2})$/;

function isClockTime(hours: string, minutes: string): boolean {
  return Number(hours) < 24 && Number(minutes) < 60;
}

function parseLesson(value: unknown, path: string): Lesson {
  const raw = asObject(value, path);
  const range = TIME_RANGE.exec(getString(raw, 'horario', path));
  if (
    !range ||
    !isClockTime(range[1], range[2]) ||
    !isClockTime(range[3], range[4])
  ) {
    throw new InvalidDataError(`${path}.horario`);
  }
  return {
    startTime: `${range[1]}:${range[2]}`,
    endTime: `${range[3]}:${range[4]}`,
    subject: getString(raw, 'disciplina', path),
  };
}

function parseDay(value: unknown, path: string): ScheduleDay {
  const raw = asObject(value, path);
  const date = getString(raw, 'dia', path);
  if (!parseIsoDate(date)) {
    throw new InvalidDataError(`${path}.dia`);
  }
  const lessons = asArray(raw.aulas ?? [], `${path}.aulas`).map(
    (lesson, index) => parseLesson(lesson, `${path}.aulas[${index}]`),
  );
  // "HH:MM" com zero à esquerda: a ordem do texto é a ordem do relógio.
  lessons.sort((a, b) => a.startTime.localeCompare(b.startTime));
  return { date, lessons };
}

/**
 * Valida a agenda de um aluno e a põe em ordem de data, venha ela do JSON ou da API.
 * Ausente ou `null` é agenda vazia.
 */
export function parseScheduleDays(value: unknown, path: string): ScheduleDay[] {
  const days = asArray(value ?? [], path)
    .map((day, index) => parseDay(day, `${path}[${index}]`))
    .sort((a, b) => a.date.localeCompare(b.date));
  assertUnique(
    days.map(day => day.date),
    path,
  );
  return days;
}

/**
 * Lê só a agenda do aluno pedido: uma agenda com defeito de outro aluno não atrapalha esta,
 * e o login nem passa por aqui. Aluno desconhecido ou sem agenda devolve lista vazia.
 */
export function parseSchedule(data: unknown, studentRm: number): ScheduleDay[] {
  const found = findStudent(data, studentRm);
  if (!found) {
    return [];
  }
  const [student, path] = found;
  return parseScheduleDays(student.agenda, `${path}.agenda`);
}
