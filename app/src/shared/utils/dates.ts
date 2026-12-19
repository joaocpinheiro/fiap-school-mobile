/**
 * Datas do JSON vêm como `AAAA-MM-DD`. Nunca usar `new Date(texto)`: ele lê em UTC e, no Brasil,
 * volta um dia. Aqui o texto é lido por partes.
 */
export type CalendarDate = { year: number; month: number; day: number };

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Devolve `null` se o texto não for uma data de calendário real (ex.: 2025-02-30). */
export function parseIsoDate(text: string): CalendarDate | null {
  const match = ISO_DATE.exec(text);
  if (!match) {
    return null;
  }
  const [year, month, day] = [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
  ];
  // Dia 0 do mês seguinte é o último dia deste mês, em UTC, sem depender do fuso do aparelho.
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return month >= 1 && month <= 12 && day >= 1 && day <= lastDay
    ? { year, month, day }
    : null;
}

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const WEEKDAYS = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];

/**
 * "Hoje" como `AAAA-MM-DD`, no fuso do aparelho. `toISOString` não serve: ele converte para UTC
 * e, à noite no Brasil, já mostraria o dia seguinte.
 */
export function toIsoDate(date: Date): string {
  const pad = (value: number, size = 2) => String(value).padStart(size, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
}

/**
 * Texto do dia como no Figma: "17 de março, segunda-feira". Escrito aqui, e não com `Intl`,
 * porque o resultado do `Intl` varia entre Android e iOS. Devolve o próprio texto se a data não existir.
 */
export function formatDayLabel(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  if (!date) {
    return isoDate;
  }
  // Só o dia da semana usa Date, em UTC, para não depender do fuso do aparelho.
  const weekday = new Date(
    Date.UTC(date.year, date.month - 1, date.day),
  ).getUTCDay();
  return `${date.day} de ${MONTHS[date.month - 1]}, ${WEEKDAYS[weekday]}`;
}
