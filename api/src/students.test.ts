import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { loadGuardians } from './data.ts';
import {
  ADELAIDE,
  call,
  GUSTAVO,
  MARINA,
  signIn,
  startTestApi,
  type TestApi,
} from './testing.ts';

const RAFAEL = 12567;
const BIANCA = 13752;

// `any` porque o teste lê o JSON cru, sem validação, só para comparar.
type Raw = Record<string, any>;

/** O aluno como está no JSON do app, para comparar com o que a API repassa. */
function rawStudent(rm: number): Raw {
  for (const guardian of loadGuardians() as Raw[]) {
    const student = guardian.alunos?.find((item: Raw) => item.rm === rm);
    if (student) {
      return student;
    }
  }
  throw new Error(`aluno ${rm} não está no JSON`);
}

let api: TestApi;
let gustavo: string;

before(async () => {
  api = await startTestApi();
  gustavo = (await signIn(api, GUSTAVO)).token;
});

after(() => api.close());

describe('agenda e boletim do próprio aluno', () => {
  test('GET /students/:rm/schedule repassa a agenda do JSON', async () => {
    const { status, body } = await call(
      api,
      'GET',
      `/students/${RAFAEL}/schedule`,
      { token: gustavo },
    );

    assert.equal(status, 200);
    assert.deepEqual(body, { agenda: rawStudent(RAFAEL).agenda });
  });

  test('GET /students/:rm/report-cards repassa o boletim do JSON', async () => {
    const { status, body } = await call(
      api,
      'GET',
      `/students/${RAFAEL}/report-cards`,
      { token: gustavo },
    );

    assert.equal(status, 200);
    assert.deepEqual(body, { boletim: rawStudent(RAFAEL).boletim });
  });

  test('aluno sem agenda nem boletim devolve null, e o app mostra o vazio', async () => {
    const guardians = [
      {
        id: 9,
        cpf: '1',
        senha: '1',
        alunos: [{ rm: 1, primeiroNome: 'Ana' }],
      },
    ];
    const local = await startTestApi({ guardians });
    try {
      const { token } = await signIn(local, { cpf: '1', senha: '1' });

      const schedule = await call(local, 'GET', '/students/1/schedule', {
        token,
      });
      const cards = await call(local, 'GET', '/students/1/report-cards', {
        token,
      });

      assert.deepEqual(schedule.body, { agenda: null });
      assert.deepEqual(cards.body, { boletim: null });
    } finally {
      await local.close();
    }
  });
});

describe('CA-07: aluno de outro responsável', () => {
  for (const route of ['schedule', 'report-cards']) {
    test(`${route}: o mesmo 404 de um aluno que não existe`, async () => {
      const other = await call(api, 'GET', `/students/${BIANCA}/${route}`, {
        token: gustavo,
      });
      const missing = await call(api, 'GET', `/students/99999/${route}`, {
        token: gustavo,
      });

      assert.equal(other.status, 404);
      assert.deepEqual(other.body, missing.body);
      assert.equal(missing.status, 404);
    });
  }

  test('a dona do aluno vê, e quem não tem alunos não vê nenhum', async () => {
    const adelaide = (await signIn(api, ADELAIDE)).token;
    const marina = (await signIn(api, MARINA)).token;
    const path = `/students/${BIANCA}/schedule`;

    assert.equal(
      (await call(api, 'GET', path, { token: adelaide })).status,
      200,
    );
    assert.equal((await call(api, 'GET', path, { token: marina })).status, 404);
  });

  test('RM que não é número é rota desconhecida', async () => {
    for (const path of ['/students/abc/schedule', '/students/1/notas']) {
      const { status } = await call(api, 'GET', path, { token: gustavo });
      assert.equal(status, 404, path);
    }
  });
});
