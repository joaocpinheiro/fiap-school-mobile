import { createFakeFirebase } from '../../../../test/fakeFirebase';
import demoGuardians from '../demoGuardians.json';
import { createJsonGuardianRepository } from '../guardianRepository';
import guardians from '../guardians.json';
import {
  createFirebaseGuardianRepository,
  emailForCpf,
  FirebaseUnreachableError,
} from './firebaseGuardianRepository';

const USERS = [
  ['Gustavo', '96929456004', '123456'],
  ['Joana', '50879567007', '987654'],
  ['Marina (sem alunos)', '00000000000', '123456'],
];
const RAFAEL_RM = 12567;

const json = createJsonGuardianRepository([...guardians, ...demoGuardians], 0);

function setup() {
  const firebase = createFakeFirebase();
  const repository = createFirebaseGuardianRepository({
    gateway: firebase.gateway,
  });
  return { ...firebase, repository };
}

afterEach(() => jest.useRealTimers());

describe('repositório do Firebase: login', () => {
  test('o e-mail do Firebase é o CPF num domínio fixo', () => {
    expect(emailForCpf('96929456004')).toBe(
      '96929456004@responsavel.fiapschool.test',
    );
  });

  test.each(USERS)(
    'CA-04: %s entra com o CPF e a senha do README e recebe os mesmos dados do JSON',
    async (_name, cpf, password) => {
      const { repository } = setup();

      expect(await repository.signIn(cpf, password)).toEqual(
        await json.signIn(cpf, password),
      );
    },
  );

  test.each([
    ['CPF desconhecido', '11111111111', '123456'],
    ['senha errada', '96929456004', 'errada'],
  ])('CA-05: %s devolve null', async (_name, cpf, password) => {
    const { repository, state } = setup();

    expect(await repository.signIn(cpf, password)).toBeNull();
    expect(state.currentUid).toBeNull();
  });

  test('CA-07: sem internet, o login falha com erro, e não com "senha inválida"', async () => {
    const { repository, state } = setup();
    state.online = false;

    await expect(repository.signIn('96929456004', '123456')).rejects.toThrow();
  });

  test('CA-07: o Firebase sem responder desiste em 10 segundos', async () => {
    jest.useFakeTimers();
    const { repository, state } = setup();
    state.silent = true;

    const attempt = repository.signIn('96929456004', '123456');
    const failed = attempt.catch((error: unknown) => error);
    await jest.advanceTimersByTimeAsync(10_000);

    expect(await failed).toBeInstanceOf(FirebaseUnreachableError);
  });

  test('documento com defeito depois do login: falha e não deixa o login no aparelho', async () => {
    const { repository, state, documents } = setup();
    documents.set('1', { primeiroNome: 'Gustavo' });

    await expect(repository.signIn('96929456004', '123456')).rejects.toThrow(
      /sobrenome/,
    );
    expect(state.currentUid).toBeNull();
  });

  test('responsável sem documento: falha e não deixa o login no aparelho', async () => {
    const { repository, state, documents } = setup();
    documents.delete('1');

    await expect(repository.signIn('96929456004', '123456')).rejects.toThrow();
    expect(state.currentUid).toBeNull();
  });
});

describe('repositório do Firebase: reabrir e sair', () => {
  test('CA-08: reabrir com o login guardado devolve o responsável da sessão', async () => {
    const { repository } = setup();
    const guardian = await repository.signIn('96929456004', '123456');

    expect(await repository.findById('1')).toEqual(guardian);
  });

  test('sem login guardado, ou com o login de outro responsável, a sessão não vale', async () => {
    const { repository } = setup();
    expect(await repository.findById('1')).toBeNull();

    await repository.signIn('50879567007', '987654');
    expect(await repository.findById('1')).toBeNull();
  });

  test('CA-09: reabrir sem internet falha com erro, sem apagar o login', async () => {
    const { repository, state } = setup();
    await repository.signIn('96929456004', '123456');
    state.online = false;

    await expect(repository.findById('1')).rejects.toThrow();
    expect(state.currentUid).toBe('1');
  });

  test('CA-10: sair apaga o login do aparelho, mesmo sem internet', async () => {
    const { repository, state } = setup();
    await repository.signIn('96929456004', '123456');
    state.online = false;

    await repository.signOut();

    expect(state.currentUid).toBeNull();
  });
});

describe('repositório do Firebase: aulas e boletim', () => {
  test('CA-04: agenda e boletim iguais aos do JSON', async () => {
    const { repository } = setup();
    await repository.signIn('96929456004', '123456');

    expect(await repository.getSchedule(RAFAEL_RM)).toEqual(
      await json.getSchedule(RAFAEL_RM),
    );
    expect(await repository.getReportCards(RAFAEL_RM)).toEqual(
      await json.getReportCards(RAFAEL_RM),
    );
  });

  test('CA-07: cada tela lê de novo; sem internet, mostra o erro, nunca dados velhos', async () => {
    const { repository, state } = setup();
    await repository.signIn('96929456004', '123456');
    await repository.getSchedule(RAFAEL_RM);
    state.online = false;

    await expect(repository.getSchedule(RAFAEL_RM)).rejects.toThrow();
    await expect(repository.getReportCards(RAFAEL_RM)).rejects.toThrow();
  });

  test('CA-11: aluno que não é do responsável devolve lista vazia', async () => {
    const { repository } = setup();
    await repository.signIn('50879567007', '987654');

    expect(await repository.getSchedule(RAFAEL_RM)).toEqual([]);
    expect(await repository.getReportCards(RAFAEL_RM)).toEqual([]);
  });

  test('sem login, aulas e boletim falham com erro', async () => {
    const { repository } = setup();

    await expect(repository.getSchedule(RAFAEL_RM)).rejects.toThrow();
    await expect(repository.getReportCards(RAFAEL_RM)).rejects.toThrow();
  });
});
