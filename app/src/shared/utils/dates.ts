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
