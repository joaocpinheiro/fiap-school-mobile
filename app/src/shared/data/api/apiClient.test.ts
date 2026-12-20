import {
  ApiUnreachableError,
  createApiClient,
  InvalidApiResponseError,
  type FetchLike,
} from './apiClient';

const BASE_URL = 'http://localhost:3333';
const TOKEN = 'token-secreto-de-teste';

function reply(status: number, text = '') {
  return Promise.resolve({ status, text: () => Promise.resolve(text) });
}

function setup(fetch: FetchLike) {
  const onUnreachable = jest.fn();
  const client = createApiClient({
    baseUrl: BASE_URL,
    fetch,
    timeoutMs: 10_000,
    onUnreachable,
  });
  return { client, onUnreachable };
}

afterEach(() => {
  jest.useRealTimers();
});

describe('cliente HTTP da API', () => {
  test('envia o JSON, o token e devolve o status e o corpo', async () => {
    const fetch = jest.fn<ReturnType<FetchLike>, Parameters<FetchLike>>(() =>
      reply(200, '{"ok":true}'),
    );
    const { client } = setup(fetch);

    const response = await client.request('POST', '/login', {
      body: { cpf: '1' },
      token: TOKEN,
    });

    expect(response).toEqual({ status: 200, body: { ok: true } });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('http://localhost:3333/login');
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"cpf":"1"}');
    expect(init.headers).toEqual({
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
  });

  test('sem token e sem corpo, não manda esses cabeçalhos', async () => {
    const fetch = jest.fn<ReturnType<FetchLike>, Parameters<FetchLike>>(() =>
      reply(204),
    );
    const { client } = setup(fetch);

    expect(await client.request('GET', '/me')).toEqual({
      status: 204,
      body: null,
    });
    expect(fetch.mock.calls[0][1].headers).toEqual({
      Accept: 'application/json',
    });
  });

  test('erro de HTTP volta como status, para o repositório decidir', async () => {
    const { client } = setup(() => reply(401, '{"erro":"x"}'));

    expect(await client.request('GET', '/me')).toEqual({
      status: 401,
      body: { erro: 'x' },
    });
  });

  test('CA-09: API desligada vira "API fora do ar" e avisa uma vez por falha', async () => {
    const { client, onUnreachable } = setup(() =>
      Promise.reject(new TypeError('Network request failed')),
    );

    await expect(client.request('GET', '/me')).rejects.toThrow(
      ApiUnreachableError,
    );
    expect(onUnreachable).toHaveBeenCalledTimes(1);
  });

  test('CA-09: sem resposta em 10 segundos, desiste', async () => {
    jest.useFakeTimers();
    let signal: AbortSignal | null | undefined;
    const { client } = setup((_url, init) => {
      signal = init.signal;
      return new Promise((_resolve, reject) => {
        init.signal?.addEventListener('abort', () =>
          reject(new Error('Aborted')),
        );
      });
    });

    // O erro é guardado já, para a promessa não ficar rejeitada sem ninguém ouvindo.
    const outcome = client.request('GET', '/me').catch((error: Error) => error);

    await jest.advanceTimersByTimeAsync(9_999);
    expect(signal?.aborted).toBe(false);
    await jest.advanceTimersByTimeAsync(1);
    expect(signal?.aborted).toBe(true);
    expect(await outcome).toBeInstanceOf(ApiUnreachableError);
  });

  test('a resposta que chega a tempo desliga o relógio', async () => {
    jest.useFakeTimers();
    const { client } = setup(() => reply(200, '{}'));

    await client.request('GET', '/me');

    expect(jest.getTimerCount()).toBe(0);
  });

  test('resposta que não é JSON é erro de dados, e não "API fora do ar"', async () => {
    const { client, onUnreachable } = setup(() => reply(200, '<html>'));

    await expect(client.request('GET', '/me')).rejects.toThrow(
      InvalidApiResponseError,
    );
    expect(onUnreachable).not.toHaveBeenCalled();
  });

  test('as mensagens de erro não trazem o token nem o corpo', async () => {
    const offline = setup(() => Promise.reject(new Error(TOKEN)));
    const broken = setup(() => reply(200, `<html>${TOKEN}`));

    for (const { client } of [offline, broken]) {
      const error = await client
        .request('POST', '/login', { body: { senha: '123' }, token: TOKEN })
        .catch((caught: Error) => caught);
      expect(String(error)).not.toContain(TOKEN);
      expect(String(error)).not.toContain('123');
    }
  });

  test.each([
    'https://api.exemplo.com',
    'http://localhost:3333',
    'http://127.0.0.1:3333',
  ])('aceita %s', baseUrl => {
    expect(() => createApiClient({ baseUrl })).not.toThrow();
  });

  test.each([
    'http://192.168.0.10:3333',
    'http://api.exemplo.com',
    'localhost:3333',
    'http://localhost:3333/',
  ])('recusa %s: senha só por HTTPS, ou no próprio computador', baseUrl => {
    expect(() => createApiClient({ baseUrl })).toThrow();
  });
});
