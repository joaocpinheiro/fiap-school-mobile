import { findStudent } from './findStudent';
import type { ReportCard, SubjectGrade, Term } from './models';
import {
  asArray,
  asObject,
  assertUnique,
  getNullableNumber,
  getNumber,
  getString,
  InvalidDataError,
} from './rawData';

const MAX_GRADE = 10;
const TERMS_PER_YEAR = 3;

function parseSubject(value: unknown, path: string): SubjectGrade {
  const raw = asObject(value, path);
  const grade = getNullableNumber(raw, 'nota', path);
  const absences = getNullableNumber(raw, 'faltas', path);
  if (grade !== null && (grade < 0 || grade > MAX_GRADE)) {
    throw new InvalidDataError(`${path}.nota`);
  }
  if (absences !== null && (!Number.isInteger(absences) || absences < 0)) {
    throw new InvalidDataError(`${path}.faltas`);
  }
  return { subject: getString(raw, 'nome', path), grade, absences };
}

function parseTerm(value: unknown, path: string): Term {
  const raw = asObject(value, path);
  const number = getNumber(raw, 'trimestre', path);
  if (!Number.isInteger(number) || number < 1 || number > TERMS_PER_YEAR) {
    throw new InvalidDataError(`${path}.trimestre`);
  }
  return {
    number,
    subjects: asArray(raw.disciplinas ?? [], `${path}.disciplinas`).map(
      (subject, index) =>
        parseSubject(subject, `${path}.disciplinas[${index}]`),
    ),
  };
}

/** No JSON o ano vem como texto ("2025"); no app é número. */
function parseYear(raw: Record<string, unknown>, path: string): number {
  const value = raw.ano;
  const year = typeof value === 'string' ? Number(value.trim()) : value;
  if (typeof year !== 'number' || !Number.isInteger(year) || year < 1900) {
    throw new InvalidDataError(`${path}.ano`);
  }
  return year;
}

function parseReportCard(value: unknown, path: string): ReportCard {
  const raw = asObject(value, path);
  const terms = asArray(raw.trimestres ?? [], `${path}.trimestres`)
    .map((term, index) => parseTerm(term, `${path}.trimestres[${index}]`))
    .sort((a, b) => a.number - b.number);
  assertUnique(
    terms.map(term => term.number),
    `${path}.trimestres`,
  );
  return {
    year: parseYear(raw, path),
    className: getString(raw, 'turma', path),
    terms,
  };
}

/**
 * Valida o boletim de um aluno e o põe do ano mais novo para o mais antigo, venha ele do JSON
 * ou da API. Ausente ou `null` é boletim vazio.
 */
export function parseReportCardList(
  value: unknown,
  path: string,
): ReportCard[] {
  const cards = asArray(value ?? [], path)
    .map((card, index) => parseReportCard(card, `${path}[${index}]`))
    .sort((a, b) => b.year - a.year);
  assertUnique(
    cards.map(card => card.year),
    path,
  );
  return cards;
}

/**
 * Lê só o boletim do aluno pedido, do ano mais novo para o mais antigo. Aluno desconhecido ou
 * sem boletim devolve lista vazia.
 */
export function parseReportCards(
  data: unknown,
  studentRm: number,
): ReportCard[] {
  const found = findStudent(data, studentRm);
  if (!found) {
    return [];
  }
  const [student, path] = found;
  return parseReportCardList(student.boletim, `${path}.boletim`);
}
