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
