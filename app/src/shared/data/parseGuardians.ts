import type { Guardian, Student } from './models';
import { asArray, asObject, getNumber, getString } from './rawData';

/** Credenciais ficam separadas do responsável para a senha nunca chegar às telas. */
export type GuardianRecord = {
  cpf: string;
  password: string;
  guardian: Guardian;
};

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
