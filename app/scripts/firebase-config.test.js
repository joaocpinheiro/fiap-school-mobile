const fs = require('fs');
const path = require('path');
const { parseFirebaseConfig, renderConfigFile } = require('./firebase-config');

const CONFIG_FILE = path.join(__dirname, '../src/shared/data/firebaseConfig.ts');

const valid = {
  apiKey: 'chave-web',
  authDomain: 'projeto.firebaseapp.com',
  projectId: 'projeto',
  storageBucket: 'projeto.appspot.com',
  messagingSenderId: '123',
  appId: '1:123:web:abc',
};

describe('script da configuração do Firebase', () => {
  it('CA-02: limpar deixa o arquivo igual ao do Git, com null', () => {
    expect(renderConfigFile(null)).toBe(fs.readFileSync(CONFIG_FILE, 'utf8'));
  });

  it('preenche o arquivo com os campos da configuração web', () => {
    const file = renderConfigFile(parseFirebaseConfig(JSON.stringify(valid)));

    expect(file).toContain("apiKey: 'chave-web',");
    expect(file).toContain("appId: '1:123:web:abc',");
    expect(file).not.toContain('= null');
  });

  it('ignora campos que o app não usa', () => {
    const config = parseFirebaseConfig(
      JSON.stringify({ ...valid, measurementId: 'G-1' }),
    );

    expect(config).not.toHaveProperty('measurementId');
  });

  it('campo obrigatório ausente falha com o nome do campo, sem mostrar valores', () => {
    const { apiKey, ...withoutKey } = valid;

    expect(() => parseFirebaseConfig(JSON.stringify(withoutKey))).toThrow(
      /"apiKey"/,
    );
    expect(() => parseFirebaseConfig(JSON.stringify(withoutKey))).not.toThrow(
      /projeto/,
    );
  });

  it('texto que não é JSON falha com uma mensagem clara', () => {
    expect(() => parseFirebaseConfig('não é json')).toThrow(/JSON/);
  });
});
