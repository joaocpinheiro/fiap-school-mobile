import type { Guardian, Student } from './models';

/** Credenciais ficam separadas do responsável para a senha nunca chegar às telas. */
export type GuardianRecord = {
  cpf: string;
  password: string;
  guardian: Guardian;
};

export class InvalidDataError extends Error {
  constructor(path: string) {
    // Só o caminho do campo: o valor pode ser um dado pessoal e não deve ir para o log.
    super(`Dado ausente ou inválido em "${path}"`);
    this.name = 'InvalidDataError';
  }
}

type RawObject = Record<string, unknown>;

function asObject(value: unknown, path: string): RawObject {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new InvalidDataError(path);
  }
  return value as RawObject;
}

function asArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new InvalidDataError(path);
  }
  return value;
}

function getString(source: RawObject, key: string, path: string): string {
  const value = source[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new InvalidDataError(`${path}.${key}`);
  }
  return value;
}

function getNumber(source: RawObject, key: string, path: string): number {
  const value = source[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new InvalidDataError(`${path}.${key}`);
  }
  return value;
}

function parseStudent(value: unknown, path: string): Student {
  const raw = asObject(value, path);
  return {
    rm: getNumber(raw, 'rm', path),
    firstName: getString(raw, 'primeiroNome', path),
    lastName: getString(raw, 'sobrenome', path),
    className: getString(raw, 'turma', path),
    period: getString(raw, 'periodo', path),
  };
}

/** Valida o JSON na entrada do app e traduz os campos para o modelo em inglês. */
export function parseGuardians(data: unknown): GuardianRecord[] {
  return asArray(data, 'raiz').map((value, index) => {
    const path = `responsavel[${index}]`;
    const raw = asObject(value, path);
    // Responsável sem alunos é um cenário válido, não um erro de dados.
    const students = asArray(raw.alunos ?? [], `${path}.alunos`);

    return {
      cpf: getString(raw, 'cpf', path),
      password: getString(raw, 'senha', path),
      guardian: {
        id: String(getNumber(raw, 'id', path)),
        firstName: getString(raw, 'primeiroNome', path),
        lastName: getString(raw, 'sobrenome', path),
        students: students.map((student, studentIndex) =>
          parseStudent(student, `${path}.alunos[${studentIndex}]`),
        ),
      },
    };
  });
}
