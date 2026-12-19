import type { Lesson, ScheduleDay } from './models';
import {
  asArray,
  asObject,
  getNumber,
  getString,
  InvalidDataError,
  type RawObject,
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

function findStudent(data: unknown, rm: number): [RawObject, string] | null {
  const guardians = asArray(data, 'raiz');
  for (let g = 0; g < guardians.length; g++) {
    const guardianPath = `responsavel[${g}]`;
    const students = asArray(
      asObject(guardians[g], guardianPath).alunos ?? [],
      `${guardianPath}.alunos`,
    );
    for (let s = 0; s < students.length; s++) {
      const path = `${guardianPath}.alunos[${s}]`;
      const student = asObject(students[s], path);
      if (getNumber(student, 'rm', path) === rm) {
        return [student, path];
      }
    }
  }
  return null;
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
  return asArray(student.agenda ?? [], `${path}.agenda`)
    .map((day, index) => parseDay(day, `${path}.agenda[${index}]`))
    .sort((a, b) => a.date.localeCompare(b.date));
}
