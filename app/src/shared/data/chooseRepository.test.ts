import { API_BASE_URL } from './apiConfig';
import { chooseRepository, unreachableHint } from './chooseRepository';
import type { GuardianRepository } from './guardianRepository';

const json = { name: 'json' } as unknown as GuardianRepository;
const api = { name: 'api' } as unknown as GuardianRepository;

function choose(apiBaseUrl: string, isDev: boolean) {
  const createApi = jest.fn(() => api);
  const chosen = chooseRepository({ apiBaseUrl, isDev, json, createApi });
  return { chosen, createApi };
}

test('CA-02: o endereço da API vai vazio no repositório; preencha só no seu computador', () => {
  expect(API_BASE_URL).toBe('');
});

test('CA-01: sem endereço, o app usa o JSON', () => {
  const { chosen, createApi } = choose('', true);

  expect(chosen).toBe(json);
  expect(createApi).not.toHaveBeenCalled();
});

test('CA-03: a release usa o JSON, mesmo com o endereço preenchido', () => {
  const { chosen, createApi } = choose('http://localhost:3333', false);

  expect(chosen).toBe(json);
  expect(createApi).not.toHaveBeenCalled();
});

test('em desenvolvimento, com o endereço preenchido, usa a API', () => {
  const { chosen, createApi } = choose('http://localhost:3333', true);

  expect(chosen).toBe(api);
  expect(createApi).toHaveBeenCalledWith('http://localhost:3333');
});

test('no Android, a dica de API fora do ar traz o adb reverse com a porta', () => {
  const hint = unreachableHint('http://localhost:3333', 'android');

  expect(hint).toContain('http://localhost:3333');
  expect(hint).toContain('adb reverse tcp:3333 tcp:3333');
});

test('no iPhone, a dica não fala de adb', () => {
  expect(unreachableHint('http://localhost:3333', 'ios')).not.toContain('adb');
});
