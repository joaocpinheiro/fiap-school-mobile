import { asArray, isObject, type RawObject } from './rawData';

/**
 * O aluno do JSON com o rm pedido, e o caminho dele para as mensagens de erro. Cadastros com defeito
 * são pulados: o de um aluno não atrapalha a agenda nem o boletim dos outros.
 */
export function findStudent(
  data: unknown,
  rm: number,
): [RawObject, string] | null {
  for (const [g, guardian] of asArray(data, 'raiz').entries()) {
    const students = isObject(guardian) ? guardian.alunos : null;
    if (!Array.isArray(students)) {
      continue;
    }
    for (const [s, student] of students.entries()) {
      if (isObject(student) && student.rm === rm) {
        return [student, `responsavel[${g}].alunos[${s}]`];
      }
    }
  }
  return null;
}
