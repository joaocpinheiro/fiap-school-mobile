/** Modelo do app, em inglês. O JSON da FIAP vem em português e é traduzido em `parseGuardians`. */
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
