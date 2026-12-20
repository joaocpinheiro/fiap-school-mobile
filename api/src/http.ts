import {
  createServer,
  type IncomingMessage,
  type RequestListener,
  type Server,
  type ServerResponse,
} from 'node:http';

/** Só o próprio computador: o JSON tem senhas, e a rede local não precisa ver a API. */
export const HOST = '127.0.0.1';

/** Um login cabe com folga em 10 KB. Mais que isso é erro ou abuso. */
const MAX_BODY_BYTES = 10 * 1024;

const MESSAGES = {
  400: 'Requisição inválida.',
  401: 'Sessão inválida ou vencida. Entre de novo.',
  404: 'Não encontrado.',
  413: 'Requisição grande demais.',
  500: 'Erro inesperado no servidor.',
};

export type ErrorStatus = keyof typeof MESSAGES;

/** Erro que vira resposta. A mensagem vai para quem chamou, então nunca traz detalhe técnico. */
export class HttpError extends Error {
  readonly status: ErrorStatus;

  constructor(status: ErrorStatus, message: string = MESSAGES[status]) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

/** Lê o corpo como JSON, com limite de tamanho. */
export function readJsonBody(request: IncomingMessage): Promise<unknown> {
  if (Number(request.headers['content-length']) > MAX_BODY_BYTES) {
    return Promise.reject(new HttpError(413));
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;

    request.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        // Para de ler: a resposta 413 sai e a conexão é fechada.
        request.pause();
        reject(new HttpError(413));
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        // A mensagem do JSON.parse pode trazer um pedaço do corpo, com a senha: não é repassada.
        reject(new HttpError(400));
      }
    });
    request.on('error', reject);
  });
}

export function sendJson(
  response: ServerResponse,
  status: number,
  body?: unknown,
) {
  // Token e dados pessoais não ficam guardados em cache.
  response.setHeader('Cache-Control', 'no-store');
  if (body === undefined) {
    response.writeHead(status).end();
    return;
  }
  response
    .writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
    .end(JSON.stringify(body));
}

export function sendError(response: ServerResponse, error: HttpError) {
  if (error.status === 413) {
    // O resto do corpo não foi lido: a conexão não pode ser reaproveitada.
    response.setHeader('Connection', 'close');
  }
  sendJson(response, error.status, { erro: error.message });
}

/** Liga o servidor em `HOST`. A porta 0 escolhe uma livre (testes). */
export function listen(
  handler: RequestListener,
  port: number,
): Promise<Server> {
  const server = createServer(handler);
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, HOST, () => resolve(server));
  });
}
