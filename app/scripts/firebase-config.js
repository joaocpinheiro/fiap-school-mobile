/*
 * Preenche ou limpa a configuração do Firebase do app (spec 008).
 *
 *   yarn firebase:config <arquivo.json>   preenche com a configuração web do console do Firebase
 *   yarn firebase:config                  preenche a partir da variável FIREBASE_CONFIG (usado na CI)
 *   yarn firebase:config --clear          volta para null: o app usa o JSON, que é o padrão
 *
 * A configuração web não é segredo, mas não vai para o Git: um teste falha se o arquivo for enviado preenchido.
 */
const fs = require('fs');
const path = require('path');

const CONFIG_FILE = path.join(__dirname, '../src/shared/data/firebaseConfig.ts');
const REQUIRED = ['apiKey', 'authDomain', 'projectId', 'appId'];
const OPTIONAL = ['storageBucket', 'messagingSenderId'];

/** Valida a configuração web e fica só com os campos que o app usa. Erros citam o campo, nunca o valor. */
function parseFirebaseConfig(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('A configuração do Firebase precisa ser um JSON.');
  }

  const config = {};
  for (const field of [...REQUIRED, ...OPTIONAL]) {
    const value = data?.[field];
    if (typeof value === 'string' && value.trim() !== '') {
      config[field] = value;
    } else if (REQUIRED.includes(field)) {
      throw new Error(`Falta o campo "${field}" na configuração do Firebase.`);
    }
  }
  return config;
}

function quote(value) {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function renderConfigFile(config) {
  const value = config
    ? `{\n${Object.entries(config)
        .map(([field, text]) => `  ${field}: ${quote(text)},`)
        .join('\n')}\n}`
    : 'null';

  return `/**
 * Configuração web do Firebase (spec 008). **\`null\`: o app usa o JSON, que é o padrão.**
 *
 * Não edite à mão: \`yarn firebase:config <arquivo.json>\` preenche e \`yarn firebase:config --clear\` limpa.
 * Não envie preenchida: um teste barra. Passo a passo no README.
 */
export type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  storageBucket?: string;
  messagingSenderId?: string;
};

export const FIREBASE_CONFIG: FirebaseConfig | null = ${value};
`;
}

function main(args, env) {
  if (args[0] === '--clear') {
    fs.writeFileSync(CONFIG_FILE, renderConfigFile(null));
    console.log('Configuração do Firebase limpa: o app usa o JSON.');
    return;
  }

  const text = args[0] ? fs.readFileSync(args[0], 'utf8') : env.FIREBASE_CONFIG;
  if (!text) {
    throw new Error(
      'Informe o arquivo da configuração web (yarn firebase:config <arquivo.json>) ou defina FIREBASE_CONFIG.',
    );
  }
  fs.writeFileSync(CONFIG_FILE, renderConfigFile(parseFirebaseConfig(text)));
  console.log(
    'Configuração do Firebase gravada. Não faça commit dela: limpe com yarn firebase:config --clear.',
  );
}

if (require.main === module) {
  try {
    main(process.argv.slice(2), process.env);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = { parseFirebaseConfig, renderConfigFile };
