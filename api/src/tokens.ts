import { randomBytes } from 'node:crypto';

/** O token vale 12 horas, contadas do login. */
export const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

type Session = { guardianId: string; expiresAt: number };

export type TokenStore = {
  /** Cria um token novo para o responsável. */
  issue(guardianId: string): string;
};

/**
 * Tokens aleatórios guardados na memória: reiniciar o servidor encerra todas as sessões.
 * O relógio vem por parâmetro, para os testes chegarem ao vencimento sem esperar.
 */
export function createTokenStore(
  ttlMs = TOKEN_TTL_MS,
  now: () => number = Date.now,
): TokenStore {
  const sessions = new Map<string, Session>();

  return {
    issue(guardianId) {
      // 32 bytes aleatórios: impossível de adivinhar, e sem segredo para guardar.
      const token = randomBytes(32).toString('base64url');
      sessions.set(token, { guardianId, expiresAt: now() + ttlMs });
      return token;
    },
  };
}
