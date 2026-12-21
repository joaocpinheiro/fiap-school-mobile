import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  buildFirebaseData,
  emailForCpf,
  loadGuardians,
} from './firebaseData.js';

const guardian = {
  id: 1,
  cpf: '96929456004',
  email: 'gustavo@example.com',
  senha: '123456',
  primeiroNome: 'Gustavo',
  sobrenome: 'da Silva',
  alunos: [{ rm: 12567, primeiroNome: 'Rafael', agenda: [], boletim: [] }],
};

describe('dados do Firebase a partir do JSON do app', () => {
  test('CA-04: o e-mail do login é o CPF no domínio fixo', () => {
    assert.equal(
      emailForCpf('96929456004'),
      '96929456004@responsavel.fiapschool.test',
    );
  });

  test('CA-04: a conta usa o id do responsável como uid, o CPF como e-mail e a senha do JSON', () => {
    const { accounts } = buildFirebaseData([guardian]);

    assert.deepEqual(accounts, [
      {
        uid: '1',
        email: '96929456004@responsavel.fiapschool.test',
        password: '123456',
      },
    ]);
  });

  test('CA-06: o documento leva nome e alunos, sem CPF, e-mail, senha nem id', () => {
    const { documents } = buildFirebaseData([guardian]);

    assert.deepEqual(documents, [
      {
        uid: '1',
        data: {
          primeiroNome: 'Gustavo',
          sobrenome: 'da Silva',
          alunos: guardian.alunos,
        },
      },
    ]);
  });

  test('CA-11: responsável sem a lista de alunos vira documento com a lista vazia', () => {
    const { alunos, ...withoutStudents } = guardian;
    const { documents } = buildFirebaseData([withoutStudents]);

    assert.deepEqual(documents[0].data.alunos, []);
  });

  test('dado inválido falha com o caminho do campo, sem mostrar o valor', () => {
    const invalid = { ...guardian, cpf: '123' };

    assert.throws(
      () => buildFirebaseData([invalid]),
      error =>
        error.message.includes('responsavel[0].cpf') &&
        !error.message.includes('123'),
    );
  });

  test('senha com menos de 6 caracteres falha: o Firebase não aceitaria', () => {
    assert.throws(
      () => buildFirebaseData([{ ...guardian, senha: '12345' }]),
      /responsavel\[0\]\.senha/,
    );
  });

  test('id ou CPF repetido falha: duas contas não podem ter o mesmo login', () => {
    const other = { ...guardian, cpf: '00000000000' };
    assert.throws(() => buildFirebaseData([guardian, other]), /id repetido/);

    const sameCpf = { ...guardian, id: 2 };
    assert.throws(() => buildFirebaseData([guardian, sameCpf]), /CPF repetido/);
  });

  test('lê os responsáveis da FIAP e o de demonstração do próprio app', () => {
    const { accounts } = buildFirebaseData(loadGuardians());

    assert.deepEqual(
      accounts.map(account => account.uid),
      ['1', '2', '3'],
    );
  });
});
