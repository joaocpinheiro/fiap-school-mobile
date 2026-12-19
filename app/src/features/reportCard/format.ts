/** Valor ainda não lançado: o Figma mostra um traço. */
export const NOT_AVAILABLE = '-';

/** Nota com uma casa e vírgula ("9,5", "8,0", "10,0"). Sem nota, "-". */
export function formatGrade(grade: number | null): string {
  return grade === null ? NOT_AVAILABLE : grade.toFixed(1).replace('.', ',');
}

/** Faltas inteiras. Zero falta é "0", e só a falta de lançamento vira "-". */
export function formatAbsences(absences: number | null): string {
  return absences === null ? NOT_AVAILABLE : String(absences);
}

/** O nome do ano no campo: turma e ano, como "7EF - 2025". */
export function formatYearLabel(card: {
  className: string;
  year: number;
}): string {
  return `${card.className} - ${card.year}`;
}

/** O título do trimestre: "1º TRIMESTRE". */
export function formatTermTitle(number: number): string {
  return `${number}º TRIMESTRE`;
}
