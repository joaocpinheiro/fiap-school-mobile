import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import {
  call,
  GUSTAVO,
  PROTECTED_ROUTES,
  signIn,
  startTestApi,
  type TestApi,
} from './testing.ts';
import { createTokenStore } from './tokens.ts';

let api: TestApi;

before(async () => {
  api = await startTestApi();
});

after(() => api.close());

describe('GET /me', () => {
  test('devolve o mesmo responsável do login', async () => {
    const { token, responsavel } = await signIn(api, GUSTAVO);
    const { status, body } = await call(api, 'GET', '/me', { token });

    assert.equal(status, 200);
    assert.deepEqual(body, { responsavel });
  });
});

describe('POST /logout', () => {
  test('encerra só o token usado, com 204', async () => {
    const { token } = await signIn(api, GUSTAVO);
    const other = await signIn(api, GUSTAVO);

    const { status, body } = await call(api, 'POST', '/logout', { token });

    assert.equal(status, 204);
    assert.equal(body, null);
    assert.equal((await call(api, 'GET', '/me', { token })).status, 401);
    assert.equal(
      (await call(api, 'GET', '/me', { token: other.token })).status,
      200,
    );
  });
});

describe('CA-06: rotas protegidas recusam com 401', () => {
  for (const [method, path] of PROTECTED_ROUTES) {
    test(`${method} ${path}`, async () => {
      const { token } = await signIn(api, GUSTAVO);
      await call(api, 'POST', '/logout', { token });

      const attempts = [
        ['sem token', {}],
        ['token inventado', { token: 'x'.repeat(43) }],
        ['cabeçalho sem token', { token: '' }],
        ['token já encerrado', { token }],
      ] as const;

      for (const [name, options] of attempts) {
        const { status, body } = await call(api, method, path, options);
        assert.equal(status, 401, name);
        assert.equal(typeof body?.erro, 'string', name);
      }
    });
  }

  test('token vencido, em todas as rotas', async () => {
    let clock = 0;
    const expiring = await startTestApi({
      tokens: createTokenStore(1000, () => clock),
    });
    try {
      const { token } = await signIn(expiring, GUSTAVO);
      clock = 1000;

      for (const [method, path] of PROTECTED_ROUTES) {
        const { status } = await call(expiring, method, path, { token });
        assert.equal(status, 401, `${method} ${path}`);
      }
    } finally {
      await expiring.close();
    }
  });

  test('outro esquema de autorização', async () => {
    const { token } = await signIn(api, GUSTAVO);
    const response = await fetch(`${api.url}/me`, {
      headers: { Authorization: `Basic ${token}` },
    });

    assert.equal(response.status, 401);
  });
});
