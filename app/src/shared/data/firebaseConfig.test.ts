import { FIREBASE_CONFIG } from './firebaseConfig';

describe('configuração do Firebase', () => {
  it('CA-01 e CA-02: vai para o Git vazia, e o app usa o JSON', () => {
    // Preenchida, ela é do seu computador ou da CI. Limpe com `yarn firebase:config --clear`.
    expect(FIREBASE_CONFIG).toBeNull();
  });
});
