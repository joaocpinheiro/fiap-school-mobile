import { chooseRepository } from './chooseRepository';
import type { GuardianRepository } from './guardianRepository';

const json = { name: 'json' } as unknown as GuardianRepository;
const firebase = { name: 'firebase' } as unknown as GuardianRepository;
const config = {
  apiKey: 'chave',
  authDomain: 'projeto.firebaseapp.com',
  projectId: 'projeto',
  appId: '1:2:web:3',
};

describe('escolha da fonte de dados', () => {
  test('CA-01: sem a configuração do Firebase, usa o JSON e nem cria o Firebase', () => {
    const createFirebase = jest.fn(() => firebase);

    expect(
      chooseRepository({ firebaseConfig: null, json, createFirebase }),
    ).toBe(json);
    expect(createFirebase).not.toHaveBeenCalled();
  });

  test('CA-07: com a configuração, usa só o Firebase, sem o JSON por trás', () => {
    const createFirebase = jest.fn(() => firebase);

    expect(
      chooseRepository({ firebaseConfig: config, json, createFirebase }),
    ).toBe(firebase);
    expect(createFirebase).toHaveBeenCalledWith(config);
  });
});
