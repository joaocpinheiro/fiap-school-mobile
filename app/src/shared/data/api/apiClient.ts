/** O mínimo do `fetch` que o cliente usa. Trocável nos testes. */
export type FetchLike = (
  url: string,
  init: RequestInit,
) => Promise<{ status: number; text(): Promise<string> }>;

export type ApiResponse = { status: number; body: unknown };

type Method = 'GET' | 'POST';

type ApiClientOptions = {
  /** Sem barra no fim. HTTPS, ou HTTP só no próprio computador. */
  baseUrl: string;
  fetch?: FetchLike;
  timeoutMs?: number;
  /** Chamado quando a API não responde: em desenvolvimento, explica o que fazer. */
  onUnreachable?: () => void;
};

export type ApiClient = {
  request(
    method: Method,
    path: string,
    options?: { body?: unknown; token?: string },
  ): Promise<ApiResponse>;
};

/** A API não respondeu: desligada, endereço errado ou mais lenta que o tempo limite. */
export class ApiUnreachableError extends Error {
  constructor() {
    // Mensagem fixa: o erro original pode trazer a URL ou o corpo, e nunca é repassado.
    super('A API não respondeu');
    this.name = 'ApiUnreachableError';
  }
}

/** A API respondeu algo fora do contrato. Só o status vai na mensagem, nunca o corpo. */
export class InvalidApiResponseError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Resposta inesperada da API (status ${status})`);
    this.name = 'InvalidApiResponseError';
    this.status = status;
  }
}

/** HTTPS em qualquer lugar; HTTP só para o próprio computador, onde a senha não passa pela rede. */
const ALLOWED_BASE_URL =
  /^(https:\/\/[^/\s]+|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;

const DEFAULT_TIMEOUT_MS = 10_000;

/** Fala com a API: JSON, token no cabeçalho e tempo limite. Não decide nada sobre os status. */
export function createApiClient({
  baseUrl,
  fetch = globalThis.fetch,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  onUnreachable = () => {},
}: ApiClientOptions): ApiClient {
  if (!ALLOWED_BASE_URL.test(baseUrl)) {
    throw new Error(
      'Endereço da API inválido: use HTTPS, ou http://localhost, sem barra no fim',
    );
  }

  return {
    async request(method, path, { body, token } = {}) {
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
      }
      if (token !== undefined) {
        headers.Authorization = `Bearer ${token}`;
      }

      // AbortController com setTimeout: funciona em todas as versões do React Native.
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      let status: number;
      let text: string;
      try {
        const response = await fetch(`${baseUrl}${path}`, {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: controller.signal,
        });
        status = response.status;
        text = await response.text();
      } catch {
        onUnreachable();
        throw new ApiUnreachableError();
      } finally {
        clearTimeout(timer);
      }

      if (text === '') {
        return { status, body: null };
      }
      try {
        return { status, body: JSON.parse(text) };
      } catch {
        throw new InvalidApiResponseError(status);
      }
    },
  };
}
