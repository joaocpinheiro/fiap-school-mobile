import {
  createFakeApi,
  createMemoryTokenStorage,
  FAKE_BASE_URL,
} from '../../../../test/fakeApi';
import demoGuardians from '../demoGuardians.json';
import { createJsonGuardianRepository } from '../guardianRepository';
import guardians from '../guardians.json';
import { InvalidDataError } from '../rawData';
import { ApiUnreachableError, createApiClient } from './apiClient';
import { createApiGuardianRepository } from './apiGuardianRepository';

const jsonRepository = createJsonGuardianRepository(
  [...guardians, ...demoGuardians],
  0,
);

const USERS = [
  ['Gustavo', '96929456004', '123456'],
  ['Adelaide', '50879567007', '987654'],
  ['Marina', '00000000000', '123456'],
] as const;

function setup(token: string | null = null) {
  const api = createFakeApi();
  const tokens = createMemoryTokenStorage(token);
  const repository = createApiGuardianRepository({
    client: createApiClient({ baseUrl: FAKE_BASE_URL, fetch: api.fetch }),
    tokens,
  });
  return { api, tokens, repository };
}

async function signedIn(cpf = '96929456004', password = '123456') {
  const context = setup();
  await context.repository.signIn(cpf, password);
  return context;
}

describe('CA-08: com a API, os mesmos dados do modo JSON', () => {
  test.each(USERS)('%s', async (_name, cpf, password) => {
    const { repository } = setup();

    const guardian = await repository.signIn(cpf, password);

    expect(guardian).toEqual(await jsonRepository.signIn(cpf, password));
    for (const student of guardian!.students) {
      expect(await repository.getSchedule(student.rm)).toEqual(
        await jsonRepository.getSchedule(student.rm),
      );
      expect(await repository.getReportCards(student.rm)).toEqual(
        await jsonRepository.getReportCards(student.rm),
      );
    }
  });
});

describe('entrar', () => {
  test('manda CPF e senha e guarda o token', async () => {
    const { tokens, api } = await signedIn();

    expect(tokens.save).toHaveBeenCalledWith('token-1');
    expect(api.state.calls[0]).toEqual({
      method: 'POST',
      path: '/login',
      token: undefined,
    });
  });

  test('CPF ou senha errados devolvem null, sem guardar token', async () => {
    const { repository, tokens } = setup();

    expect(await repository.signIn('96929456004', '000000')).toBeNull();
    expect(tokens.save).not.toHaveBeenCalled();
  });

  test('CA-09: API desligada é erro, nunca "senha inválida" nem o JSON', async () => {
    const { repository, api } = setup();
    api.state.online = false;

    await expect(repository.signIn('96929456004', '123456')).rejects.toThrow(
      ApiUnreachableError,
    );
  });

  test('erro do servidor é erro, e não "senha inválida"', async () => {
    const { repository, api } = setup();
    api.state.override = () => [500, { erro: 'x' }];

    await expect(repository.signIn('96929456004', '123456')).rejects.toThrow(
      'status 500',
    );
  });

  test('responsável quebrado na resposta é erro, e o token não é guardado', async () => {
    const { repository, api, tokens } = setup();
    api.state.override = () => [200, { token: 't', responsavel: { id: 1 } }];

    await expect(repository.signIn('96929456004', '123456')).rejects.toThrow(
      InvalidDataError,
    );
    expect(tokens.save).not.toHaveBeenCalled();
  });

  test('resposta sem token é erro', async () => {
    const { repository, api } = setup();
    api.state.override = () => [200, { responsavel: guardians[0] }];

    await expect(repository.signIn('96929456004', '123456')).rejects.toThrow(
      'status 200',
    );
  });
});

describe('reabrir o app', () => {
  test('CA-10: com o token válido, devolve o responsável', async () => {
    const { repository } = await signedIn();

    expect(await repository.findById('1')).toMatchObject({
      id: '1',
      firstName: 'Gustavo',
    });
  });

  test('CA-10: token recusado leva ao login e é apagado', async () => {
    const { repository, api, tokens } = await signedIn();
    api.sessions.clear();

    expect(await repository.findById('1')).toBeNull();
    expect(tokens.clear).toHaveBeenCalled();
  });

  test('sem token salvo, nem chama a API', async () => {
    const { repository, api } = setup();

    expect(await repository.findById('1')).toBeNull();
    expect(api.state.calls).toEqual([]);
  });

  test('token de outro responsável não abre esta sessão', async () => {
    const { repository } = await signedIn();

    expect(await repository.findById('2')).toBeNull();
  });

  test('CA-11: API desligada é erro, e o token continua salvo', async () => {
    const { repository, api, tokens } = await signedIn();
    api.state.online = false;

    await expect(repository.findById('1')).rejects.toThrow(ApiUnreachableError);
    expect(tokens.clear).not.toHaveBeenCalled();
  });
});

describe('agenda e boletim', () => {
  test('CA-09: API desligada é erro, e não lista vazia', async () => {
    const { repository, api } = await signedIn();
    api.state.online = false;

    await expect(repository.getSchedule(12567)).rejects.toThrow(
      ApiUnreachableError,
    );
    await expect(repository.getReportCards(12567)).rejects.toThrow(
      ApiUnreachableError,
    );
  });

  test('aluno que a API não mostra (404) é erro, e não "sem aulas"', async () => {
    const { repository } = await signedIn();

    await expect(repository.getSchedule(13752)).rejects.toThrow('status 404');
    await expect(repository.getReportCards(13752)).rejects.toThrow(
      'status 404',
    );
  });

  test('token recusado é erro', async () => {
    const { repository, api } = await signedIn();
    api.sessions.clear();

    await expect(repository.getSchedule(12567)).rejects.toThrow('status 401');
  });

  test('CA-13: aluno sem agenda nem boletim mostra o vazio', async () => {
    const { repository, api } = await signedIn();
    api.state.override = path =>
      path.endsWith('schedule')
        ? [200, { agenda: null }]
        : [200, { boletim: null }];

    expect(await repository.getSchedule(12567)).toEqual([]);
    expect(await repository.getReportCards(12567)).toEqual([]);
  });

  test('resposta sem a chave esperada é erro, e não vazio', async () => {
    const { repository, api } = await signedIn();
    api.state.override = () => [200, {}];

    await expect(repository.getSchedule(12567)).rejects.toThrow('status 200');
    await expect(repository.getReportCards(12567)).rejects.toThrow(
      'status 200',
    );
  });

  test('agenda com defeito é validada como no modo JSON', async () => {
    const { repository, api } = await signedIn();
    api.state.override = () => [200, { agenda: [{ dia: '2025-13-40' }] }];

    await expect(repository.getSchedule(12567)).rejects.toThrow(
      'resposta.agenda[0].dia',
    );
  });
});

describe('sair', () => {
  test('CA-12: apaga o token e avisa o servidor', async () => {
    const { repository, api, tokens } = await signedIn();

    await repository.signOut();

    expect(tokens.clear).toHaveBeenCalled();
    expect(api.state.calls.at(-1)).toEqual({
      method: 'POST',
      path: '/logout',
      token: 'token-1',
    });
  });

  test('CA-12: com a API desligada, apaga o token e não dá erro', async () => {
    const { repository, api, tokens } = await signedIn();
    api.state.online = false;

    await expect(repository.signOut()).resolves.toBeUndefined();
    expect(await tokens.load()).toBeNull();
  });

  test('não espera a resposta do servidor', async () => {
    const { repository, api, tokens } = await signedIn();
    jest.useFakeTimers();
    api.state.hanging = true;

    await expect(repository.signOut()).resolves.toBeUndefined();
    expect(await tokens.load()).toBeNull();

    // O aviso ao servidor desiste sozinho no tempo limite, sem erro solto.
    await jest.advanceTimersByTimeAsync(10_000);
    jest.useRealTimers();
  });

  test('sem token salvo, não chama a API', async () => {
    const { repository, api } = setup();

    await repository.signOut();

    expect(api.state.calls).toEqual([]);
  });
});
