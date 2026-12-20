import type { IncomingMessage, RequestListener } from 'node:http';
import { findByLogin, isObject, toPublicGuardian } from './data.ts';
import { HttpError, readJsonBody, sendError, sendJson } from './http.ts';
import type { TokenStore } from './tokens.ts';

type ApiOptions = {
  guardians: unknown[];
  tokens: TokenStore;
  /** Recebe só método, caminho e status: nunca o corpo nem os cabeçalhos. */
  log?: (line: string) => void;
};

type Reply = { status: number; body?: unknown };

/** As rotas da API (contrato na spec 007). */
export function createApi({
  guardians,
  tokens,
  log = console.log,
}: ApiOptions): RequestListener {
  async function login(request: IncomingMessage): Promise<Reply> {
    const body = await readJsonBody(request);
    if (
      !isObject(body) ||
      typeof body.cpf !== 'string' ||
      typeof body.senha !== 'string'
    ) {
      throw new HttpError(400);
    }
    const guardian = findByLogin(guardians, body.cpf, body.senha);
    if (!guardian) {
      // A mesma resposta para CPF desconhecido e senha errada: não revela quem tem cadastro.
      throw new HttpError(401, 'CPF ou senha inválidos.');
    }
    return {
      status: 200,
      body: {
        token: tokens.issue(String(guardian.id)),
        responsavel: toPublicGuardian(guardian),
      },
    };
  }

  function route(request: IncomingMessage, path: string): Promise<Reply> {
    if (request.method === 'POST' && path === '/login') {
      return login(request);
    }
    throw new HttpError(404);
  }

  return (request, response) => {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    response.on('finish', () =>
      log(`${request.method} ${path} ${response.statusCode}`),
    );

    Promise.resolve()
      .then(() => route(request, path))
      .then(reply => sendJson(response, reply.status, reply.body))
      .catch((error: unknown) => {
        if (error instanceof HttpError) {
          sendError(response, error);
          return;
        }
        // Erro de programação: o detalhe fica só no terminal, e quem chamou recebe o 500.
        log(`Erro inesperado: ${error instanceof Error ? error.stack : error}`);
        sendError(response, new HttpError(500));
      });
  };
}
