import type { IncomingMessage, RequestListener } from 'node:http';
import {
  findById,
  findByLogin,
  findStudentOf,
  isObject,
  toPublicGuardian,
  type RawObject,
} from './data.ts';
import { HttpError, readJsonBody, sendError, sendJson } from './http.ts';
import type { TokenStore } from './tokens.ts';

type ApiOptions = {
  guardians: unknown[];
  tokens: TokenStore;
  /** Recebe só método, caminho e status: nunca o corpo nem os cabeçalhos. */
  log?: (line: string) => void;
};

type Reply = { status: number; body?: unknown };

type Session = { token: string; guardian: RawObject };

const BEARER = /^Bearer ([\w-]+)$/;
const STUDENT_ROUTE = /^\/students\/(\d+)\/(schedule|report-cards)$/;

/**
 * Só pedidos endereçados ao próprio computador. Escutar em 127.0.0.1 não basta: uma página aberta
 * no navegador poderia chegar aqui trocando o endereço do site (DNS rebinding).
 */
const LOCAL_HOST = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
/** JSON no login: um formulário de outro site só consegue mandar texto, e é recusado. */
const JSON_CONTENT = /^application\/json\s*(;|$)/i;

/** As rotas da API (contrato na spec 007). */
export function createApi({
  guardians,
  tokens,
  log = console.log,
}: ApiOptions): RequestListener {
  async function login(request: IncomingMessage): Promise<Reply> {
    if (!JSON_CONTENT.test(request.headers['content-type'] ?? '')) {
      throw new HttpError(400);
    }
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

  /** O token do cabeçalho e o responsável dele. Ausente, inválido, vencido ou encerrado: 401. */
  function authenticate(request: IncomingMessage): Session {
    const token = BEARER.exec(request.headers.authorization ?? '')?.[1];
    const guardianId = token ? tokens.resolve(token) : null;
    const guardian = guardianId ? findById(guardians, guardianId) : null;
    if (!token || !guardian) {
      throw new HttpError(401);
    }
    return { token, guardian };
  }

  async function route(request: IncomingMessage, path: string): Promise<Reply> {
    if (!LOCAL_HOST.test(request.headers.host ?? '')) {
      throw new HttpError(400);
    }
    if (request.method === 'POST' && path === '/login') {
      return login(request);
    }
    if (request.method === 'GET' && path === '/me') {
      const { guardian } = authenticate(request);
      return { status: 200, body: { responsavel: toPublicGuardian(guardian) } };
    }
    if (request.method === 'POST' && path === '/logout') {
      tokens.revoke(authenticate(request).token);
      return { status: 204 };
    }
    const studentRoute = request.method === 'GET' && STUDENT_ROUTE.exec(path);
    if (studentRoute) {
      const { guardian } = authenticate(request);
      const student = findStudentOf(guardian, Number(studentRoute[1]));
      if (!student) {
        // Aluno de outro responsável recebe o mesmo 404 de um que não existe: não revela quem existe.
        throw new HttpError(404);
      }
      // `null` quando o aluno não tem: a chave sempre vem, e o app sabe que não é resposta cortada.
      return studentRoute[2] === 'schedule'
        ? { status: 200, body: { agenda: student.agenda ?? null } }
        : { status: 200, body: { boletim: student.boletim ?? null } };
    }
    throw new HttpError(404);
  }

  return (request, response) => {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    response.on('finish', () =>
      log(`${request.method} ${path} ${response.statusCode}`),
    );

    route(request, path)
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
