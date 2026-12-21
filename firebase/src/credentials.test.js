import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { describe, test } from 'node:test';
import { REPO_ROOT, resolveKeyPath } from './credentials.js';

describe('chave de administrador', () => {
  test('sem a variável GOOGLE_APPLICATION_CREDENTIALS, explica o que fazer', () => {
    assert.throws(() => resolveKeyPath({}), /GOOGLE_APPLICATION_CREDENTIALS/);
  });

  test('CA-02: chave dentro do repositório é recusada, para não ir para o Git', () => {
    const inside = resolve(REPO_ROOT, 'firebase', 'chave.json');

    assert.throws(
      () => resolveKeyPath({ GOOGLE_APPLICATION_CREDENTIALS: inside }),
      /fora do repositório/,
    );
  });

  test('chave fora do repositório é aceita', () => {
    const outside = resolve(REPO_ROOT, '..', 'firebase-chave', 'chave.json');

    assert.equal(
      resolveKeyPath({ GOOGLE_APPLICATION_CREDENTIALS: outside }),
      outside,
    );
  });
});
