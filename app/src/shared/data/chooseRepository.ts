import type { GuardianRepository } from './guardianRepository';

type Options = {
  apiBaseUrl: string;
  /** `__DEV__` vem de fora: assim o teste confere a release sem compilar uma (CA-03). */
  isDev: boolean;
  json: GuardianRepository;
  /** Só é chamada quando a API é a escolhida. */
  createApi: (baseUrl: string) => GuardianRepository;
};

/**
 * O JSON é o padrão. A API só entra em desenvolvimento, com o endereço preenchido. Se ela falhar,
 * o app mostra o erro, e nunca troca para o JSON sozinho (ADR 0009).
 */
export function chooseRepository({
  apiBaseUrl,
  isDev,
  json,
  createApi,
}: Options): GuardianRepository {
  return isDev && apiBaseUrl !== '' ? createApi(apiBaseUrl) : json;
}

/** O que dizer no terminal quando a API não responde, com o comando que costuma resolver. */
export function unreachableHint(baseUrl: string, os: string): string {
  const port = /:(\d+)$/.exec(baseUrl)?.[1];
  const hint =
    os === 'android' && port
      ? ` No Android, rode: adb reverse tcp:${port} tcp:${port}`
      : '';
  return `[API] ${baseUrl} não respondeu. Ela está ligada (yarn start dentro de api/)?${hint}`;
}
