/** Modelo do app, em inglês. O JSON da FIAP vem em português e é traduzido nos arquivos `parse*`. */
export type Student = {
  rm: number;
  firstName: string;
  lastName: string;
  className: string;
  period: string;
};

export type Guardian = {
  /** Texto, e não número: serviços como o Firebase identificam usuários assim. */
  id: string;
  firstName: string;
  lastName: string;
  students: Student[];
};

export type Lesson = {
  /** `HH:MM`, 24 horas. */
  startTime: string;
  endTime: string;
  subject: string;
};

export type ScheduleDay = {
  /** `AAAA-MM-DD`. Para mostrar ou comparar, usar `shared/utils/dates`, nunca `new Date(texto)`. */
  date: string;
  /** Em ordem de horário. Vazio num dia sem aulas (fim de semana, por exemplo). */
  lessons: Lesson[];
};

export type SubjectGrade = {
  subject: string;
  /** De 0 a 10. `null` quando a nota ainda não foi lançada. */
  grade: number | null;
  /** `null` quando as faltas ainda não foram lançadas. Zero falta é `0`. */
  absences: number | null;
};

export type Term = {
  /** 1, 2 ou 3. */
  number: number;
  subjects: SubjectGrade[];
};

export type ReportCard = {
  year: number;
  /** A turma do aluno naquele ano: muda de um ano para o outro. */
  className: string;
  /** Em ordem de trimestre. */
  terms: Term[];
};
