import { asArray, asObject, getNumber, type RawObject } from './rawData';

/** O aluno do JSON com o rm pedido, e o caminho dele para as mensagens de erro. */
export function findStudent(
  data: unknown,
  rm: number,
): [RawObject, string] | null {
  const guardians = asArray(data, 'raiz');
  for (let g = 0; g < guardians.length; g++) {
    const guardianPath = `responsavel[${g}]`;
    const students = asArray(
      asObject(guardians[g], guardianPath).alunos ?? [],
      `${guardianPath}.alunos`,
    );
    for (let s = 0; s < students.length; s++) {
      const path = `${guardianPath}.alunos[${s}]`;
      const student = asObject(students[s], path);
      if (getNumber(student, 'rm', path) === rm) {
        return [student, path];
      }
    }
  }
  return null;
}
