import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';
import { InvalidDataError } from './rawData';

const repository = createJsonGuardianRepository(guardians, 0);

// `any` porque o teste estraga o JSON de propósito, em qualquer campo.
type Defect = (data: any[]) => void;

/** Cópia do JSON da FIAP com um defeito. O arquivo original não muda. */
function withDefect(change: Defect) {
  const data = JSON.parse(JSON.stringify(guardians));
  change(data);
  return createJsonGuardianRepository(data, 0);
}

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

describe('um defeito no cadastro de um responsável não atrapalha os outros', () => {
  test.each<[string, Defect]>([
    ['aluno sem período', data => delete data[1].alunos[0].periodo],
    ['aluno com turma null', data => (data[1].alunos[0].turma = null)],
    ['aluno com RM em texto', data => (data[1].alunos[0].rm = '13752')],
    ['alunos que não são uma lista', data => (data[1].alunos = 'quebrado')],
    ['responsável sem sobrenome', data => delete data[1].sobrenome],
    ['responsável sem CPF', data => delete data[1].cpf],
    ['responsável null', data => (data[1] = null)],
  ])('%s', async (_caso, change) => {
    const broken = withDefect(change);

    expect(await broken.signIn('96929456004', '123456')).not.toBeNull();
    expect(await broken.signIn('96929456004', '987654')).toBeNull();
    expect(await broken.findById('1')).not.toBeNull();
  });

  test('quem tem o defeito vê um erro, e não "senha inválida"', async () => {
    const broken = withDefect(data => delete data[1].alunos[0].periodo);

    await expect(broken.signIn('50879567007', '987654')).rejects.toThrow(
      'responsavel[1].alunos[0].periodo',
    );
    await expect(broken.findById('2')).rejects.toThrow(InvalidDataError);
  });

  test.each<[string, Defect]>([
    ['aluno com RM em texto', data => (data[0].alunos[0].rm = '12567')],
    ['aluno null', data => (data[0].alunos[0] = null)],
    ['alunos que não são uma lista', data => (data[0].alunos = 'quebrado')],
    ['responsável null', data => (data[0] = null)],
  ])('a agenda e o boletim dos outros abrem: %s', async (_caso, change) => {
    const broken = withDefect(change);

    expect(await broken.getSchedule(13752)).toHaveLength(7);
    expect(await broken.getReportCards(13752)).toHaveLength(1);
  });
});
