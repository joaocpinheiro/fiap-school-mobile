import { guardianRepository } from './defaultRepository';
import demoGuardians from './demoGuardians.json';
import guardians from './guardians.json';

test('CA-06: o usuário de demonstração entra e não tem alunos', async () => {
  const guardian = await guardianRepository.signIn('00000000000', '123456');

  expect(guardian).toEqual({
    id: '3',
    firstName: 'Marina',
    lastName: 'Lopes',
    students: [],
  });
});

test('CA-06: os responsáveis da FIAP continuam entrando', async () => {
  const guardian = await guardianRepository.signIn('50879567007', '987654');

  expect(guardian?.firstName).toBe('Adelaide');
});

test('o usuário de demonstração não repete id nem CPF do JSON da FIAP', () => {
  const all = [...guardians, ...demoGuardians];

  expect(new Set(all.map(item => item.id)).size).toBe(all.length);
  expect(new Set(all.map(item => item.cpf)).size).toBe(all.length);
});
