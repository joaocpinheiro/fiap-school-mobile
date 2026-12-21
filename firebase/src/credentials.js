import { isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));

/**
 * O caminho da chave de administrador (conta de serviço), que é um segredo.
 * O script só usa o caminho e nunca mostra o conteúdo. Dentro do repositório,
 * a chave correria o risco de ir para o Git: o script se recusa a usá-la.
 */
export function resolveKeyPath(env) {
  const value = env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!value) {
    throw new Error(
      'Defina GOOGLE_APPLICATION_CREDENTIALS com o caminho da chave da conta de serviço do Firebase.',
    );
  }

  const keyPath = resolve(value);
  const fromRepo = relative(REPO_ROOT, keyPath);
  const insideRepo = !fromRepo.startsWith('..') && !isAbsolute(fromRepo);
  if (insideRepo) {
    throw new Error(
      'Guarde a chave da conta de serviço fora do repositório, para ela nunca ir para o Git.',
    );
  }
  return keyPath;
}
