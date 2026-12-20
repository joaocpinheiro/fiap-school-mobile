import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTokenStore, TOKEN_TTL_MS } from './tokens.ts';

test('o token vale 12 horas', () => {
  assert.equal(TOKEN_TTL_MS, 12 * 60 * 60 * 1000);
});

test('CA-06: o token leva ao responsável até vencer', () => {
  let clock = 0;
  const tokens = createTokenStore(1000, () => clock);
  const token = tokens.issue('1');

  clock = 999;
  assert.equal(tokens.resolve(token), '1');
  clock = 1000;
  assert.equal(tokens.resolve(token), null);
});

test('CA-06: token encerrado ou desconhecido não leva a ninguém', () => {
  const tokens = createTokenStore();
  const token = tokens.issue('1');
  const other = tokens.issue('1');

  tokens.revoke(token);

  assert.equal(tokens.resolve(token), null);
  assert.equal(tokens.resolve('inventado'), null);
  assert.equal(tokens.resolve(other), '1');
});
