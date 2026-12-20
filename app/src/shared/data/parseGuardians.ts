import type { Guardian, Student } from './models';
import {
  asArray,
  asObject,
  getNumber,
  getString,
  isObject,
  type RawObject,
} from './rawData';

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

/** Valida o responsável e traduz os campos para o modelo em inglês, sem o CPF e a senha. */
function parseGuardian(raw: RawObject, path: string): Guardian {
  // Responsável sem alunos é um cenário válido, não um erro de dados.
  const students = asArray(raw.alunos ?? [], `${path}.alunos`);

  return {
    id: String(getNumber(raw, 'id', path)),
    firstName: getString(raw, 'primeiroNome', path),
    lastName: getString(raw, 'sobrenome', path),
    students: students.map((student, index) =>
      parseStudent(student, `${path}.alunos[${index}]`),
    ),
  };
}

/**
 * Procura o responsável e valida só ele: um cadastro com defeito não impede os outros de entrar.
 * Quem procura recebe os campos como vieram no JSON, ainda sem validação.
 */
export function findGuardian(
  data: unknown,
  matches: (raw: RawObject) => boolean,
): Guardian | null {
  for (const [index, raw] of asArray(data, 'raiz').entries()) {
    if (isObject(raw) && matches(raw)) {
      return parseGuardian(raw, `responsavel[${index}]`);
    }
  }
  return null;
}
