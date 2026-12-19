import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';
import { InvalidDataError } from './parseGuardians';

const repository = createJsonGuardianRepository(guardians, 0);

describe('repositório de responsáveis', () => {
  test('CA-03: credenciais corretas devolvem o responsável e seus alunos', async () => {
    const guardian = await repository.signIn('96929456004', '123456');

    expect(guardian).toEqual({
      id: '1',
      firstName: 'Gustavo',
      lastName: 'da Silva',
      students: [
        {
          rm: 12567,
          firstName: 'Rafael',
          lastName: 'da Silva',
          className: '7EF',
          period: 'Matutino',
        },
        {
          rm: 12568,
          firstName: 'Joana',
          lastName: 'da Silva',
          className: '2EM',
          period: 'Matutino',
        },
      ],
    });
  });

  test.each([
    ['senha errada', '96929456004', '000000'],
    ['CPF desconhecido', '11111111111', '123456'],
    ['senha de outro responsável', '96929456004', '987654'],
  ])('CA-04: %s devolve null', async (_caso, cpf, password) => {
    expect(await repository.signIn(cpf, password)).toBeNull();
  });

  test('a senha e o CPF não saem do repositório', async () => {
    const json = JSON.stringify(
      await repository.signIn('96929456004', '123456'),
    );

    expect(json).not.toContain('123456');
    expect(json).not.toContain('96929456004');
  });

  test('CA-08: id que não existe mais devolve null', async () => {
    expect(await repository.findById('999')).toBeNull();
  });

  test('responsável sem alunos é aceito', async () => {
    const data = [{ ...guardians[0], alunos: undefined }];
    const guardian = await createJsonGuardianRepository(data, 0).findById('1');

    expect(guardian?.students).toEqual([]);
  });

  test('campo obrigatório ausente gera erro com o caminho, sem expor o valor', async () => {
    const data = [{ ...guardians[0], primeiroNome: null }];
    const result = createJsonGuardianRepository(data, 0).findById('1');

    await expect(result).rejects.toThrow(InvalidDataError);
    await expect(result).rejects.toThrow('responsavel[0].primeiroNome');
  });
});
