// Prova as regras no Firebase de verdade, como o app faria (CA-05, CA-06):
// entra com dois responsáveis e confere o que cada um consegue ler e gravar.
// Usa só a configuração web (FIREBASE_CONFIG), a mesma do app; nada de chave de administrador.
import { buildFirebaseData, loadGuardians } from './firebaseData.js';

function readConfig(env) {
  try {
    const config = JSON.parse(env.FIREBASE_CONFIG ?? '');
    if (config.apiKey && config.projectId) return config;
  } catch {
    // Cai na mensagem abaixo.
  }
  throw new Error(
    'Defina FIREBASE_CONFIG com a configuração web do Firebase (JSON com apiKey e projectId).',
  );
}

async function signIn(apiKey, email, password) {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  const body = await response.json();
  // O token fica só na memória: nunca vai para o log.
  return response.ok ? body.idToken : null;
}

async function main() {
  const { apiKey, projectId } = readConfig(process.env);
  const base = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/responsaveis`;
  const [first, second] = buildFirebaseData(loadGuardians()).accounts;

  const token = await signIn(apiKey, first.email, first.password);
  if (!token) throw new Error(`O responsável ${first.uid} não conseguiu entrar.`);

  const request = (path, { auth = true, ...options } = {}) =>
    fetch(`${base}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(auth ? { Authorization: `Bearer ${token}` } : {}),
      },
    }).then(response => response.status);

  const field = JSON.stringify({ fields: { primeiroNome: { stringValue: 'X' } } });
  const checks = [
    ['senha errada não entra', async () =>
      (await signIn(apiKey, first.email, 'senha-errada')) === null],
    ['sem login não lê nada', async () =>
      (await request(`/${first.uid}`, { auth: false })) === 403],
    [`responsável ${first.uid} lê o próprio documento`, async () =>
      (await request(`/${first.uid}`)) === 200],
    [`responsável ${first.uid} não lê o do responsável ${second.uid}`, async () =>
      (await request(`/${second.uid}`)) === 403],
    ['não lista os documentos de todos', async () =>
      (await request('')) === 403],
    ['não altera o próprio documento', async () =>
      (await request(`/${first.uid}?updateMask.fieldPaths=primeiroNome`, {
        method: 'PATCH',
        body: field,
      })) === 403],
    ['não cria documento novo', async () =>
      (await request('?documentId=intruso', { method: 'POST', body: field })) === 403],
  ];

  let failures = 0;
  for (const [name, check] of checks) {
    const ok = await check();
    if (!ok) failures += 1;
    console.log(`${ok ? 'OK    ' : 'FALHOU'} ${name}`);
  }
  if (failures > 0) {
    throw new Error(`${failures} conferência(s) falharam.`);
  }
  console.log('Regras conferidas.');
}

main().catch(error => {
  console.error('Falhou:', error.message);
  process.exit(1);
});
