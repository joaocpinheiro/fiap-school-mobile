import { readFileSync } from 'node:fs';

export type RawObject = Record<string, unknown>;

/** Os JSON ficam no app. A API os lê de lá: não existe segunda cópia dos dados. */
const DATA_DIR = new URL('../../app/src/shared/data/', import.meta.url);
const DATA_FILES = ['guardians.json', 'demoGuardians.json'];

const GUARDIAN_FIELDS = ['id', 'primeiroNome', 'sobrenome'];
const STUDENT_FIELDS = ['rm', 'primeiroNome', 'sobrenome', 'turma', 'periodo'];

/** Os responsáveis do JSON da FIAP e o usuário de demonstração, como o app os vê. */
export function loadGuardians(): unknown[] {
  return DATA_FILES.flatMap(file => {
    const data: unknown = JSON.parse(
      readFileSync(new URL(file, DATA_DIR), 'utf8'),
    );
    if (!Array.isArray(data)) {
      throw new Error(`${file} precisa ser uma lista de responsáveis`);
    }
    return data;
  });
}

export function isObject(value: unknown): value is RawObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** O primeiro responsável com esse CPF e essa senha. A API não valida os dados: quem valida é o app. */
export function findByLogin(
  guardians: unknown[],
  cpf: string,
  senha: string,
): RawObject | null {
  return (
    guardians
      .filter(isObject)
      .find(raw => raw.cpf === cpf && raw.senha === senha) ?? null
  );
}

export function findById(guardians: unknown[], id: string): RawObject | null {
  return guardians.filter(isObject).find(raw => String(raw.id) === id) ?? null;
}

/** O aluno com esse RM, só entre os alunos do próprio responsável. */
export function findStudentOf(
  guardian: RawObject,
  rm: number,
): RawObject | null {
  const students = Array.isArray(guardian.alunos) ? guardian.alunos : [];
  return students.filter(isObject).find(student => student.rm === rm) ?? null;
}

function pick(source: RawObject, fields: string[]): RawObject {
  return Object.fromEntries(
    fields
      .filter(field => Object.hasOwn(source, field))
      .map(field => [field, source[field]]),
  );
}

/**
 * O responsável que a API devolve, montado campo a campo: um campo novo no JSON nunca sai por
 * engano. CPF, e-mail, senha, agenda e boletim ficam de fora.
 */
export function toPublicGuardian(raw: RawObject): RawObject {
  const students = raw.alunos;
  return {
    ...pick(raw, GUARDIAN_FIELDS),
    // Defeito no JSON segue adiante, para o app mostrar o erro como no modo JSON, mas sem dados.
    alunos: Array.isArray(students)
      ? students.map(student =>
          isObject(student) ? pick(student, STUDENT_FIELDS) : student,
        )
      : isObject(students)
      ? {}
      : students,
  };
}
