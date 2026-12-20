import assert from 'node:assert/strict';
import { request } from 'node:http';
import { after, before, describe, test } from 'node:test';
import {
  ADELAIDE,
  call,
  GUSTAVO,
  MARINA,
  startTestApi,
  type TestApi,
} from './testing.ts';

let api: TestApi;

/** POST /login com cabeçalhos escolhidos à mão, até o Host, que o `fetch` não deixa trocar. */
function rawLogin(headers: Record<string, string>): Promise<number> {
  const body = JSON.stringify(GUSTAVO);
  return new Promise((resolve, reject) => {
    const req = request(
      `${api.url}/login`,
      {
        method: 'POST',
        headers: { ...headers, 'Content-Length': body.length },
      },
      response => {
        response.resume();
        resolve(response.statusCode ?? 0);
      },
    );
    req.on('error', reject);
    req.end(body);
  });
}

before(async () => {
  api = await startTestApi();
});

after(() => api.close());

describe('ligar a API', () => {
  test('CA-04: aceita conexões só do próprio computador', () => {
    assert.equal(api.address, '127.0.0.1');
  });
});

describe('POST /login', () => {
  test('CA-05: CPF e senha certos devolvem o token e o responsável', async () => {
    const { status, body } = await call(api, 'POST', '/login', {
      body: GUSTAVO,
    });

    assert.equal(status, 200);
    assert.match(String(body?.token), /^[\w-]{43}$/);
    assert.deepEqual(body?.responsavel, {
      id: 1,
      primeiroNome: 'Gustavo',
      sobrenome: 'da Silva',
      alunos: [
        {
          rm: 12567,
          primeiroNome: 'Rafael',
          sobrenome: 'da Silva',
          turma: '7EF',
          periodo: 'Matutino',
        },
        {
          rm: 12568,
          primeiroNome: 'Joana',
          sobrenome: 'da Silva',
          turma: '2EM',
          periodo: 'Matutino',
        },
      ],
    });
  });

  test('CA-05: o usuário de demonstração entra e não tem alunos', async () => {
    const { status, body } = await call(api, 'POST', '/login', {
      body: MARINA,
    });

    assert.equal(status, 200);
    assert.deepEqual(body?.responsavel, {
      id: 3,
      primeiroNome: 'Marina',
      sobrenome: 'Lopes',
      alunos: [],
    });
  });

  test('CA-05: a resposta não traz CPF, e-mail, senha, agenda nem boletim', async () => {
    const { body } = await call(api, 'POST', '/login', { body: ADELAIDE });
    const text = JSON.stringify(body?.responsavel);

    for (const field of ['cpf', 'email', 'senha', 'agenda', 'boletim']) {
      assert.ok(!text.includes(`"${field}"`), field);
    }
    assert.ok(!text.includes(ADELAIDE.cpf));
  });

  test('CA-05: cada login recebe um token diferente', async () => {
    const first = await call(api, 'POST', '/login', { body: GUSTAVO });
    const second = await call(api, 'POST', '/login', { body: GUSTAVO });

    assert.notEqual(first.body?.token, second.body?.token);
  });

  test('CA-05: CPF desconhecido e senha errada devolvem o mesmo 401', async () => {
    const unknownCpf = await call(api, 'POST', '/login', {
      body: { cpf: '11111111111', senha: GUSTAVO.senha },
    });
    const wrongPassword = await call(api, 'POST', '/login', {
      body: { cpf: GUSTAVO.cpf, senha: '000000' },
    });

    assert.equal(unknownCpf.status, 401);
    assert.deepEqual(unknownCpf.body, wrongPassword.body);
    assert.equal(wrongPassword.status, 401);
    assert.equal(typeof unknownCpf.body?.erro, 'string');
  });

  test('senha de outro responsável não entra', async () => {
    const { status } = await call(api, 'POST', '/login', {
      body: { cpf: GUSTAVO.cpf, senha: ADELAIDE.senha },
    });

    assert.equal(status, 401);
  });

  for (const [name, options] of [
    ['corpo que não é JSON', { rawBody: '{cpf:' }],
    ['corpo vazio', {}],
    ['corpo que é uma lista', { body: [GUSTAVO] }],
    ['CPF em número', { body: { cpf: 96929456004, senha: '123456' } }],
    ['sem senha', { body: { cpf: GUSTAVO.cpf } }],
  ] as const) {
    test(`400: ${name}`, async () => {
      const { status, body } = await call(api, 'POST', '/login', options);

      assert.equal(status, 400);
      assert.deepEqual(Object.keys(body ?? {}), ['erro']);
    });
  }

  test('413: corpo grande demais', async () => {
    const { status } = await call(api, 'POST', '/login', {
      body: { ...GUSTAVO, sobra: 'x'.repeat(20_000) },
    });

    assert.equal(status, 413);
  });
});

describe('pedidos de fora do app', () => {
  test('400: Host que não é o próprio computador (proteção contra DNS rebinding)', async () => {
    const status = await rawLogin({
      Host: 'site-malicioso.example',
      'Content-Type': 'application/json',
    });

    assert.equal(status, 400);
  });

  test('aceita localhost e 127.0.0.1, com ou sem porta', async () => {
    for (const host of ['localhost:3333', '127.0.0.1:3333', 'localhost']) {
      const status = await rawLogin({
        Host: host,
        'Content-Type': 'application/json',
      });
      assert.equal(status, 200, host);
    }
  });

  test('400: login sem Content-Type de JSON, como um formulário de outro site enviaria', async () => {
    for (const type of ['text/plain', 'application/x-www-form-urlencoded']) {
      assert.equal(await rawLogin({ 'Content-Type': type }), 400, type);
    }
  });

  test('aceita o JSON com charset', async () => {
    const status = await rawLogin({
      'Content-Type': 'application/json; charset=utf-8',
    });

    assert.equal(status, 200);
  });
});

describe('qualquer rota', () => {
  test('404: rota que não existe, ou método errado', async () => {
    for (const [method, path] of [
      ['GET', '/'],
      ['GET', '/login'],
      ['POST', '/nada'],
    ]) {
      const { status, body } = await call(api, method, path);

      assert.equal(status, 404, `${method} ${path}`);
      assert.equal(typeof body?.erro, 'string');
    }
  });

  test('a resposta não fica guardada em cache', async () => {
    const { headers } = await call(api, 'POST', '/login', { body: GUSTAVO });

    assert.equal(headers.get('cache-control'), 'no-store');
    assert.match(String(headers.get('content-type')), /^application\/json/);
  });

  test('CPF, senha e token nunca vão para o log', async () => {
    const { body } = await call(api, 'POST', '/login', { body: ADELAIDE });
    await call(api, 'POST', '/login', {
      body: { cpf: ADELAIDE.cpf, senha: 'errada' },
    });
    const log = api.logLines.join('\n');

    assert.ok(log.includes('POST /login 200'));
    assert.ok(!log.includes(ADELAIDE.cpf));
    assert.ok(!log.includes(ADELAIDE.senha));
    assert.ok(!log.includes('errada'));
    assert.ok(!log.includes(String(body?.token)));
  });
});
