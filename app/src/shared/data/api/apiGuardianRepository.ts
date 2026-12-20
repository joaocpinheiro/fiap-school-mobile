import type { GuardianRepository } from '../guardianRepository';
import { parseGuardian } from '../parseGuardians';
import { parseReportCardList } from '../parseReportCards';
import { parseScheduleDays } from '../parseSchedule';
import { isObject } from '../rawData';
import {
  InvalidApiResponseError,
  type ApiClient,
  type ApiResponse,
} from './apiClient';
import type { TokenStorage } from './tokenStorage';

type Options = {
  client: ApiClient;
  tokens: TokenStorage;
};

/**
 * O campo pedido de uma resposta 200. Qualquer outro status, ou a chave ausente, é erro: a tela
 * mostra "TENTAR DE NOVO", e nunca uma lista vazia que esconderia o problema.
 */
function field({ status, body }: ApiResponse, key: string): unknown {
  if (status !== 200 || !isObject(body) || !(key in body)) {
    throw new InvalidApiResponseError(status);
  }
  return body[key];
}

/**
 * Lê os dados da API própria (spec 007). A API repassa o JSON em português, e o app valida e
 * traduz com o mesmo código do modo JSON. Se a API falhar, o erro aparece: nunca troca para o JSON.
 */
export function createApiGuardianRepository({
  client,
  tokens,
}: Options): GuardianRepository {
  async function getStudentData(rm: number, route: string, key: string) {
    const token = (await tokens.load()) ?? undefined;
    const response = await client.request('GET', `/students/${rm}/${route}`, {
      token,
    });
    return field(response, key);
  }

  return {
    async signIn(cpf, password) {
      const response = await client.request('POST', '/login', {
        body: { cpf, senha: password },
      });
      if (response.status === 401) {
        return null;
      }
      const token = field(response, 'token');
      if (typeof token !== 'string' || token === '') {
        throw new InvalidApiResponseError(response.status);
      }
      // Valida antes de guardar: resposta quebrada não deixa token para trás.
      const guardian = parseGuardian(
        field(response, 'responsavel'),
        'resposta.responsavel',
      );
      await tokens.save(token);
      return guardian;
    },

    async findById(id) {
      const token = await tokens.load();
      if (!token) {
        return null;
      }
      const response = await client.request('GET', '/me', { token });
      if (response.status === 401) {
        // Token vencido ou servidor reiniciado: a pessoa entra de novo.
        await tokens.clear();
        return null;
      }
      const guardian = parseGuardian(
        field(response, 'responsavel'),
        'resposta.responsavel',
      );
      return guardian.id === id ? guardian : null;
    },

    async getSchedule(studentRm) {
      const agenda = await getStudentData(studentRm, 'schedule', 'agenda');
      return parseScheduleDays(agenda, 'resposta.agenda');
    },

    async getReportCards(studentRm) {
      const boletim = await getStudentData(
        studentRm,
        'report-cards',
        'boletim',
      );
      return parseReportCardList(boletim, 'resposta.boletim');
    },

    async signOut() {
      const token = await tokens.load();
      // Apaga primeiro: sair funciona mesmo com a API desligada.
      await tokens.clear();
      if (token) {
        // Avisa o servidor sem esperar. Se ele não ouvir, o token vence sozinho em 12 horas.
        client.request('POST', '/logout', { token }).catch(() => {});
      }
    },
  };
}
