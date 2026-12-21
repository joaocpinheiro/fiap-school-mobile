// Carrega no Firebase as contas, os dados e as regras, a partir dos JSON do app.
// Pode rodar de novo: atualiza o que já existe.
import { readFileSync } from 'node:fs';
import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getSecurityRules } from 'firebase-admin/security-rules';
import { resolveKeyPath } from './credentials.js';
import { buildFirebaseData, loadGuardians } from './firebaseData.js';

const RULES_FILE = new URL('../firestore.rules', import.meta.url);

async function saveAccount(auth, account) {
  try {
    await auth.updateUser(account.uid, {
      email: account.email,
      password: account.password,
    });
    return 'atualizada';
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
    await auth.createUser(account);
    return 'criada';
  }
}

async function main() {
  // Valida tudo antes de tocar no Firebase: dado com defeito não carrega nada.
  const { accounts, documents } = buildFirebaseData(loadGuardians());

  initializeApp({ credential: cert(resolveKeyPath(process.env)) });

  const auth = getAuth();
  for (const account of accounts) {
    // Só o uid no log: CPF, e-mail e senha nunca são mostrados.
    console.log(`conta ${account.uid}: ${await saveAccount(auth, account)}`);
  }

  const batch = getFirestore().batch();
  for (const { uid, data } of documents) {
    batch.set(getFirestore().doc(`responsaveis/${uid}`), data);
  }
  await batch.commit();
  console.log(`documentos gravados: ${documents.length}`);

  await getSecurityRules().releaseFirestoreRulesetFromSource(
    readFileSync(RULES_FILE, 'utf8'),
  );
  console.log('regras do Firestore publicadas');
}

main().catch(error => {
  // Só o código e a mensagem: nunca a chave nem os dados.
  console.error('Falhou:', error.code ?? '', error.message);
  process.exit(1);
});
