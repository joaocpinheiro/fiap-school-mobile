import type { FirebaseConfig } from './firebaseConfig';

// O jest.setup.ts troca a configuração por null, para os testes usarem o JSON. Aqui vale a real.
const { FIREBASE_CONFIG } = jest.requireActual<{
  FIREBASE_CONFIG: FirebaseConfig | null;
}>('./firebaseConfig');

describe('configuração do Firebase (spec 011)', () => {
  it('CA-01: vai para o Git preenchida, com o Firebase do projeto', () => {
    // Vazia, quem clona usaria o JSON. Volte com `git checkout` ou `yarn firebase:config <arquivo>`.
    expect(FIREBASE_CONFIG).not.toBeNull();
    expect(FIREBASE_CONFIG?.projectId).toBe('fiap-school-40c40');
  });

  it.each(['apiKey', 'authDomain', 'projectId', 'appId'] as const)(
    'CA-01: o campo obrigatório %s está preenchido',
    field => {
      expect(FIREBASE_CONFIG?.[field]).toMatch(/\S/);
    },
  );
});
