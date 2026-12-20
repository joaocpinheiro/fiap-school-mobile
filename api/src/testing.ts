import type { AddressInfo } from 'node:net';
import { createApi } from './api.ts';
import { loadGuardians } from './data.ts';
import { listen } from './http.ts';
import { createTokenStore, type TokenStore } from './tokens.ts';

type Options = {
  guardians?: unknown[];
  tokens?: TokenStore;
};

/** Sobe a API de verdade numa porta livre, com os JSON do app, e guarda o que ela escreveria no log. */
export async function startTestApi(options: Options = {}) {
  const logLines: string[] = [];
  const server = await listen(
    createApi({
      guardians: options.guardians ?? loadGuardians(),
      tokens: options.tokens ?? createTokenStore(),
      log: line => logLines.push(line),
    }),
    0,
  );
  const { address, port } = server.address() as AddressInfo;

  return {
    address,
    url: `http://${address}:${port}`,
    logLines,
    close() {
      server.closeAllConnections();
      return new Promise<void>(resolve => server.close(() => resolve()));
    },
  };
}

export type TestApi = Awaited<ReturnType<typeof startTestApi>>;

/** Chama a API e devolve o status e o corpo já lido. */
export async function call(
  api: TestApi,
  method: string,
  path: string,
  options: { body?: unknown; rawBody?: string; token?: string } = {},
) {
  const headers: Record<string, string> = {};
  if (options.token !== undefined) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  let body = options.rawBody;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  const response = await fetch(`${api.url}${path}`, { method, headers, body });
  const text = await response.text();

  return {
    status: response.status,
    headers: response.headers,
    body: text ? (JSON.parse(text) as Record<string, unknown>) : null,
  };
}

/** Entra e devolve o token e o responsável. */
export async function signIn(
  api: TestApi,
  credentials: { cpf: string; senha: string },
) {
  const { status, body } = await call(api, 'POST', '/login', {
    body: credentials,
  });
  if (status !== 200) {
    throw new Error(`login devolveu ${status}`);
  }
  return body as { token: string; responsavel: Record<string, unknown> };
}

/** Toda rota que exige token. */
export const PROTECTED_ROUTES = [
  ['GET', '/me'],
  ['POST', '/logout'],
  ['GET', '/students/12567/schedule'],
  ['GET', '/students/12567/report-cards'],
] as const;

/** Os usuários do README: CPF e senha. */
export const GUSTAVO = { cpf: '96929456004', senha: '123456' };
export const ADELAIDE = { cpf: '50879567007', senha: '987654' };
export const MARINA = { cpf: '00000000000', senha: '123456' };
