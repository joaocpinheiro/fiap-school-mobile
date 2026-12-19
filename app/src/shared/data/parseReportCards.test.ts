import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';
import { InvalidDataError } from './rawData';

const RAFAEL = 12567;
const BIANCA = 13752;
const repository = createJsonGuardianRepository(guardians, 0);

type Json = Record<string, any>;

/** Cópia do JSON da FIAP com o boletim do primeiro aluno trocado. */
function withReportCards(boletim: unknown) {
  const data: Json[] = JSON.parse(JSON.stringify(guardians));
  data[0].alunos[0].boletim = boletim;
  return createJsonGuardianRepository(data, 0);
}

const term = (disciplinas: unknown[], trimestre = 1) => ({
  trimestre,
  disciplinas,
});
const card = (trimestres: unknown[], ano: unknown = '2025') => ({
  ano,
  turma: '7EF',
  trimestres,
});

describe('boletim do aluno', () => {
  test('CA-01: devolve o ano mais novo primeiro, com a turma de cada ano', async () => {
    const cards = await repository.getReportCards(RAFAEL);

    expect(cards.map(item => [item.year, item.className])).toEqual([
      [2025, '7EF'],
      [2024, '6EF'],
    ]);
    expect(cards[0].terms.map(item => item.number)).toEqual([1, 2, 3]);
  });

  test('traduz nota e faltas para o modelo do app', async () => {
    const [current] = await repository.getReportCards(RAFAEL);

    expect(current.terms[0].subjects[0]).toEqual({
      subject: 'Língua Portuguesa',
      grade: 9.5,
      absences: 0,
    });
  });

  test('CA-04: nota e faltas null viram null, e zero falta continua 0', async () => {
    const [current] = await repository.getReportCards(RAFAEL);

    expect(current.terms[1].subjects[0]).toEqual({
      subject: 'Língua Portuguesa',
      grade: null,
      absences: null,
    });
    expect(current.terms[0].subjects[0].absences).toBe(0);
  });

  test('só o Rafael tem boletim de 2024', async () => {
    expect(await repository.getReportCards(12568)).toHaveLength(1);
    expect(await repository.getReportCards(BIANCA)).toHaveLength(1);
  });

  test('a lista de disciplinas é de cada trimestre: a Bianca não tem Arte no 1º', async () => {
    const [current] = await repository.getReportCards(BIANCA);
    const names = (index: number) =>
      current.terms[index].subjects.map(item => item.subject);

    expect(names(0)).toHaveLength(11);
    expect(names(0)).not.toContain('Arte');
    expect(names(1)).toHaveLength(12);
  });

  test('aluno desconhecido ou sem boletim devolve lista vazia', async () => {
    expect(await repository.getReportCards(1)).toEqual([]);
    expect(await withReportCards(undefined).getReportCards(RAFAEL)).toEqual([]);
  });

  test('ordena anos e trimestres que vierem fora de ordem', async () => {
    const cards = await withReportCards([
      card([term([], 2), term([], 1)], '2024'),
      card([], '2025'),
    ]).getReportCards(RAFAEL);

    expect(cards.map(item => item.year)).toEqual([2025, 2024]);
    expect(cards[1].terms.map(item => item.number)).toEqual([1, 2]);
  });

  test('aceita campos de nota e faltas ausentes, como "ainda não lançado"', async () => {
    const [only] = await withReportCards([
      card([term([{ nome: 'Arte' }])]),
    ]).getReportCards(RAFAEL);

    expect(only.terms[0].subjects[0]).toEqual({
      subject: 'Arte',
      grade: null,
      absences: null,
    });
  });

  test.each([
    ['ano que não é número', card([], 'dois mil'), 'boletim[0].ano'],
    ['turma vazia', { ...card([]), turma: ' ' }, 'boletim[0].turma'],
    [
      'trimestre inválido',
      card([term([], 0)]),
      'boletim[0].trimestres[0].trimestre',
    ],
    [
      'trimestre acima do 3º',
      card([term([], 4)]),
      'boletim[0].trimestres[0].trimestre',
    ],
    [
      'trimestre repetido',
      card([term([], 1), term([], 1)]),
      'boletim[0].trimestres',
    ],
    [
      'disciplina sem nome',
      card([term([{ nota: 5, faltas: 0 }])]),
      'disciplinas[0].nome',
    ],
    [
      'nota acima de 10',
      card([term([{ nome: 'A', nota: 10.5, faltas: 0 }])]),
      'disciplinas[0].nota',
    ],
    [
      'nota negativa',
      card([term([{ nome: 'A', nota: -1, faltas: 0 }])]),
      'disciplinas[0].nota',
    ],
    [
      'nota em texto',
      card([term([{ nome: 'A', nota: '9', faltas: 0 }])]),
      'disciplinas[0].nota',
    ],
    [
      'faltas quebradas',
      card([term([{ nome: 'A', nota: 5, faltas: 1.5 }])]),
      'disciplinas[0].faltas',
    ],
    [
      'faltas negativas',
      card([term([{ nome: 'A', nota: 5, faltas: -1 }])]),
      'disciplinas[0].faltas',
    ],
  ])('dado inválido: %s', async (_name, invalid, path) => {
    const attempt = withReportCards([invalid]).getReportCards(RAFAEL);

    await expect(attempt).rejects.toThrow(InvalidDataError);
    await expect(attempt).rejects.toThrow(path);
  });

  test('dado inválido: ano repetido', async () => {
    const attempt = withReportCards([card([]), card([])]).getReportCards(
      RAFAEL,
    );

    await expect(attempt).rejects.toThrow(InvalidDataError);
  });

  test('o erro cita só o caminho do campo, nunca o valor', async () => {
    const attempt = withReportCards([
      card([term([{ nome: 'Segredo', nota: 'valor-secreto', faltas: 0 }])]),
    ]).getReportCards(RAFAEL);

    await expect(attempt).rejects.not.toThrow(/valor-secreto|Segredo/);
  });

  test('um boletim com defeito do Rafael não atrapalha o da Bianca nem o login', async () => {
    const broken = withReportCards('quebrado');

    await expect(broken.getReportCards(RAFAEL)).rejects.toThrow(
      InvalidDataError,
    );
    expect(await broken.getReportCards(BIANCA)).toHaveLength(1);
    expect(await broken.signIn('96929456004', '123456')).not.toBeNull();
  });
});
