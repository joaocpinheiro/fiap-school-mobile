import type { Guardian, ReportCard, ScheduleDay } from './models';
import { parseGuardians } from './parseGuardians';
import { parseReportCards } from './parseReportCards';
import { parseSchedule } from './parseSchedule';

/** Contrato da fonte de dados. Trocar o JSON por uma API ou pelo Firebase muda só a implementação. */
export interface GuardianRepository {
  /** Devolve `null` quando o CPF ou a senha não conferem. `cpf` só com números. */
  signIn(cpf: string, password: string): Promise<Guardian | null>;
  findById(id: string): Promise<Guardian | null>;
  /** Os dias da agenda do aluno, em ordem. Lista vazia se ele não tiver agenda. */
  getSchedule(studentRm: number): Promise<ScheduleDay[]>;
  /** Os boletins do aluno, do ano mais novo para o mais antigo. Lista vazia se ele não tiver. */
  getReportCards(studentRm: number): Promise<ReportCard[]>;
  /** Encerra a sessão na fonte de dados, quando ela tiver uma. */
  signOut(): Promise<void>;
}

/**
 * Lê os responsáveis de um JSON embutido no app.
 * A conferência de senha no aparelho só é aceitável por serem dados fictícios do desafio (ADR 0004).
 */
export function createJsonGuardianRepository(
  data: unknown,
  signInDelayMs: number,
): GuardianRepository {
  return {
    async signIn(cpf, password) {
      // Simula a espera de uma API, para o estado de carregamento do layout existir de verdade.
      await new Promise<void>(resolve => setTimeout(resolve, signInDelayMs));

      const record = parseGuardians(data).find(
        item => item.cpf === cpf && item.password === password,
      );
      return record?.guardian ?? null;
    },

    async findById(id) {
      const record = parseGuardians(data).find(item => item.guardian.id === id);
      return record?.guardian ?? null;
    },

    async getSchedule(studentRm) {
      return parseSchedule(data, studentRm);
    },

    async getReportCards(studentRm) {
      return parseReportCards(data, studentRm);
    },

    async signOut() {
      // O JSON não guarda sessão. Numa API ou no Firebase, é aqui que ela é encerrada.
    },
  };
}
