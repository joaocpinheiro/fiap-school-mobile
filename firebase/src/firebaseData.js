import { readFileSync } from 'node:fs';

/** Os JSON ficam no app: o Firestore é carregado a partir deles, sem segunda cópia dos dados. */
const DATA_DIR = new URL('../../app/src/shared/data/', import.meta.url);
const DATA_FILES = ['guardians.json', 'demoGuardians.json'];

/** O Firebase entra por e-mail; a tela continua pedindo o CPF. O app monta o mesmo e-mail. */
const EMAIL_DOMAIN = 'responsavel.fiapschool.test';

/** O Firebase Authentication não aceita senha menor que isso. */
const MIN_PASSWORD_LENGTH = 6;

export class InvalidDataError extends Error {
  constructor(message) {
    // Só o caminho do campo: o valor pode ser um dado pessoal e não deve ir para o log.
    super(message);
    this.name = 'InvalidDataError';
  }
}

export function emailForCpf(cpf) {
  return `${cpf}@${EMAIL_DOMAIN}`;
}

/** Os responsáveis do JSON da FIAP e o usuário de demonstração, como o app os vê. */
export function loadGuardians() {
  return DATA_FILES.flatMap(file => {
    const data = JSON.parse(readFileSync(new URL(file, DATA_DIR), 'utf8'));
    if (!Array.isArray(data)) {
      throw new InvalidDataError(`${file} precisa ser uma lista de responsáveis`);
    }
    return data;
  });
}

function invalid(path) {
  return new InvalidDataError(`Dado ausente ou inválido em "${path}"`);
}

function readGuardian(raw, path) {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw invalid(path);
  }
  const { id, cpf, senha, primeiroNome, sobrenome, alunos = [] } = raw;

  if (!Number.isInteger(id) || id < 1) throw invalid(`${path}.id`);
  if (typeof cpf !== 'string' || !/^\d{11}$/.test(cpf)) {
    throw invalid(`${path}.cpf`);
  }
  if (typeof senha !== 'string' || senha.length < MIN_PASSWORD_LENGTH) {
    throw invalid(`${path}.senha`);
  }
  for (const [key, value] of Object.entries({ primeiroNome, sobrenome })) {
    if (typeof value !== 'string' || value.trim() === '') {
      throw invalid(`${path}.${key}`);
    }
  }
  if (!Array.isArray(alunos)) throw invalid(`${path}.alunos`);

  return { id, cpf, senha, primeiroNome, sobrenome, alunos };
}

/**
 * Separa o que vai para o Authentication (login) do que vai para o Firestore (dados).
 * O documento não leva CPF, e-mail nem senha: a senha fica só no Authentication, com hash.
 * O `uid` é o `id` do responsável, para a sessão salva no app continuar valendo.
 */
export function buildFirebaseData(guardians) {
  const ids = new Set();
  const cpfs = new Set();
  const accounts = [];
  const documents = [];

  guardians.forEach((raw, index) => {
    const path = `responsavel[${index}]`;
    const guardian = readGuardian(raw, path);

    if (ids.has(guardian.id)) {
      throw new InvalidDataError(`id repetido em "${path}.id"`);
    }
    if (cpfs.has(guardian.cpf)) {
      throw new InvalidDataError(`CPF repetido em "${path}.cpf"`);
    }
    ids.add(guardian.id);
    cpfs.add(guardian.cpf);

    const uid = String(guardian.id);
    accounts.push({
      uid,
      email: emailForCpf(guardian.cpf),
      password: guardian.senha,
    });
    documents.push({
      uid,
      data: {
        primeiroNome: guardian.primeiroNome,
        sobrenome: guardian.sobrenome,
        alunos: guardian.alunos,
      },
    });
  });

  return { accounts, documents };
}
