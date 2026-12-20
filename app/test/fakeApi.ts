/**
 * API falsa para os testes do app, montada a partir dos mesmos JSON que a API de verdade lê.
 * Segue o contrato da spec 007, para o modo API não se afastar dos dados reais.
 */
import demoGuardians from '../src/shared/data/demoGuardians.json';
import guardians from '../src/shared/data/guardians.json';
import type { FetchLike } from '../src/shared/data/api/apiClient';

export const FAKE_BASE_URL = 'http://localhost:3333';

// `any` porque a API falsa lê o JSON cru, sem validação, como o servidor.
type Raw = Record<string, any>;
type Reply = [status: number, body?: unknown];

const DATA: Raw[] = [...guardians, ...demoGuardians];

function publicGuardian(guardian: Raw) {
  return {
    id: guardian.id,
    primeiroNome: guardian.primeiroNome,
    sobrenome: guardian.sobrenome,
    alunos: (guardian.alunos ?? []).map((student: Raw) => ({
      rm: student.rm,
      primeiroNome: student.primeiroNome,
      sobrenome: student.sobrenome,
      turma: student.turma,
      periodo: student.periodo,
    })),
  };
}

export function createFakeApi(data: Raw[] = DATA) {
  const sessions = new Map<string, Raw>();
  let issued = 0;
  const state = {
    /** Desligada: toda chamada falha como falha a rede. */
    online: true,
    /** Recebe a chamada e nunca responde, até o app desistir pelo tempo limite. */
    hanging: false,
    /** Só estas rotas falham como falha a rede. */
    unreachable: null as ((path: string) => boolean) | null,
    /** Troca a resposta de uma rota, para simular erro ou dado quebrado. */
    override: null as ((path: string) => Reply | null) | null,
    calls: [] as { method: string; path: string; token?: string }[],
  };

  function handle(method: string, path: string, body: Raw, token?: string) {
    const overridden = state.override?.(path);
    if (overridden) {
      return overridden;
    }
    if (method === 'POST' && path === '/login') {
      const guardian = data.find(
        item => item.cpf === body.cpf && item.senha === body.senha,
      );
      if (!guardian) {
        return [401, { erro: 'CPF ou senha inválidos.' }] as Reply;
      }
      const newToken = `token-${++issued}`;
      sessions.set(newToken, guardian);
      return [
        200,
        { token: newToken, responsavel: publicGuardian(guardian) },
      ] as Reply;
    }
    const guardian = token ? sessions.get(token) : undefined;
    if (!guardian) {
      return [
        401,
        { erro: 'Sessão inválida ou vencida. Entre de novo.' },
      ] as Reply;
    }
    if (method === 'GET' && path === '/me') {
      return [200, { responsavel: publicGuardian(guardian) }] as Reply;
    }
    if (method === 'POST' && path === '/logout') {
      sessions.delete(token!);
      return [204] as Reply;
    }
    const match = /^\/students\/(\d+)\/(schedule|report-cards)$/.exec(path);
    const student = match
      ? (guardian.alunos ?? []).find(
          (item: Raw) => item.rm === Number(match[1]),
        )
      : undefined;
    if (!match || !student) {
      return [404, { erro: 'Não encontrado.' }] as Reply;
    }
    return match[2] === 'schedule'
      ? ([200, { agenda: student.agenda ?? null }] as Reply)
      : ([200, { boletim: student.boletim ?? null }] as Reply);
  }

  const fetch: FetchLike = async (url, init) => {
    const path = url.slice(FAKE_BASE_URL.length);
    if (!state.online || state.unreachable?.(path)) {
      throw new TypeError('Network request failed');
    }
    if (state.hanging) {
      return new Promise((_resolve, reject) =>
        init.signal?.addEventListener('abort', () =>
          reject(new Error('Aborted')),
        ),
      );
    }
    const headers = (init.headers ?? {}) as Record<string, string>;
    const token = headers.Authorization?.replace(/^Bearer /, '');
    const method = init.method ?? 'GET';
    state.calls.push({ method, path, token });
    const body = init.body ? JSON.parse(String(init.body)) : {};
    const [status, reply] = handle(method, path, body, token);
    return {
      status,
      text: async () => (reply === undefined ? '' : JSON.stringify(reply)),
    };
  };

  return { fetch, state, sessions };
}

/** Token guardado na memória, no lugar do Keychain. */
export function createMemoryTokenStorage(initial: string | null = null) {
  let stored = initial;
  return {
    load: jest.fn(async () => stored),
    save: jest.fn(async (token: string) => {
      stored = token;
    }),
    clear: jest.fn(async () => {
      stored = null;
    }),
  };
}
