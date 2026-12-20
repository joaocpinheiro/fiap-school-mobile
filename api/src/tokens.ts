import { randomBytes } from 'node:crypto';

/** O token vale 12 horas, contadas do login. */
export const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

type Session = { guardianId: string; expiresAt: number };

export type TokenStore = {
  /** Cria um token novo para o responsável. */
  issue(guardianId: string): string;
  /** O responsável do token, ou `null` se ele não existe, venceu ou foi encerrado. */
  resolve(token: string): string | null;
  revoke(token: string): void;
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

  function removeExpired() {
    const time = now();
    for (const [token, session] of sessions) {
      if (session.expiresAt <= time) {
        sessions.delete(token);
      }
    }
  }

  return {
    issue(guardianId) {
      // Sem isto, quem entra e nunca sai deixaria tokens vencidos na memória para sempre.
      removeExpired();
      // 32 bytes aleatórios: impossível de adivinhar, e sem segredo para guardar.
      const token = randomBytes(32).toString('base64url');
      sessions.set(token, { guardianId, expiresAt: now() + ttlMs });
      return token;
    },

    resolve(token) {
      const session = sessions.get(token);
      if (!session) {
        return null;
      }
      if (session.expiresAt <= now()) {
        sessions.delete(token);
        return null;
      }
      return session.guardianId;
    },

    revoke(token) {
      sessions.delete(token);
    },
  };
}
