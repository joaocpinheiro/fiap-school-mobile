import { createJsonGuardianRepository } from './guardianRepository';
import guardians from './guardians.json';
import { InvalidDataError } from './rawData';

const RAFAEL = 12567;
const repository = createJsonGuardianRepository(guardians, 0);

type Json = Record<string, any>;

/** Cópia do JSON da FIAP com a agenda do primeiro aluno trocada. */
function withAgenda(agenda: unknown) {
  const data: Json[] = JSON.parse(JSON.stringify(guardians));
  data[0].alunos[0].agenda = agenda;
  return createJsonGuardianRepository(data, 0);
}

describe('agenda do aluno', () => {
  test('CA-01: devolve os 7 dias, com as aulas em ordem de horário', async () => {
    const days = await repository.getSchedule(RAFAEL);

    expect(days.map(day => day.date)).toEqual([
      '2025-03-16',
      '2025-03-17',
      '2025-03-18',
      '2025-03-19',
      '2025-03-20',
      '2025-03-21',
      '2025-03-22',
    ]);
    expect(days[1].lessons).toHaveLength(6);
    expect(days[1].lessons[0]).toEqual({
      startTime: '07:15',
      endTime: '08:00',
      subject: 'Matemática I',
    });
  });

  test('CA-06: sábado e domingo vêm sem aulas', async () => {
    const days = await repository.getSchedule(RAFAEL);

    expect(days[0].lessons).toEqual([]);
    expect(days[6].lessons).toEqual([]);
  });

  test('cada aluno recebe a própria agenda', async () => {
    const joana = await repository.getSchedule(12568);

    expect(joana[1].lessons[0].subject).toBe('Geografia');
  });

  test('ordena dias e aulas que vierem fora de ordem', async () => {
    const days = await withAgenda([
      {
        dia: '2025-03-18',
        aulas: [
          { horario: '10:00 - 10:45', disciplina: 'B' },
          { horario: '07:15 - 08:00', disciplina: 'A' },
        ],
      },
      { dia: '2025-03-17', aulas: [] },
    ]).getSchedule(RAFAEL);

    expect(days.map(day => day.date)).toEqual(['2025-03-17', '2025-03-18']);
    expect(days[1].lessons.map(lesson => lesson.subject)).toEqual(['A', 'B']);
  });

  test('CA-09: aluno que não existe devolve lista vazia', async () => {
    expect(await repository.getSchedule(99999)).toEqual([]);
  });

  test('CA-09: aluno sem o campo agenda devolve lista vazia', async () => {
    const data: Json[] = JSON.parse(JSON.stringify(guardians));
    delete data[0].alunos[0].agenda;

    const days = await createJsonGuardianRepository(data, 0).getSchedule(
      RAFAEL,
    );

    expect(days).toEqual([]);
  });

  test('CA-08: horário fora do formato gera erro com o caminho, sem o valor', async () => {
    const result = withAgenda([
      {
        dia: '2025-03-17',
        aulas: [{ horario: '25:99 - 08:00', disciplina: 'A' }],
      },
    ]).getSchedule(RAFAEL);

    await expect(result).rejects.toThrow(InvalidDataError);
    await expect(result).rejects.toThrow(
      'responsavel[0].alunos[0].agenda[0].aulas[0].horario',
    );
    await expect(result).rejects.not.toThrow('25:99');
  });

  test('CA-08: data inexistente gera erro', async () => {
    const result = withAgenda([{ dia: '2025-02-30', aulas: [] }]).getSchedule(
      RAFAEL,
    );

    await expect(result).rejects.toThrow(
      'responsavel[0].alunos[0].agenda[0].dia',
    );
  });

  test('CA-08: dia repetido gera erro, sem atrapalhar a agenda de outro aluno', async () => {
    const broken = withAgenda([
      { dia: '2025-03-17', aulas: [] },
      { dia: '2025-03-18', aulas: [] },
      { dia: '2025-03-17', aulas: [] },
    ]);
    const result = broken.getSchedule(RAFAEL);

    await expect(result).rejects.toThrow(InvalidDataError);
    await expect(result).rejects.toThrow('"responsavel[0].alunos[0].agenda"');
    expect(await broken.getSchedule(12568)).toHaveLength(7);
  });

  test('CA-08: disciplina vazia gera erro', async () => {
    const result = withAgenda([
      {
        dia: '2025-03-17',
        aulas: [{ horario: '07:15 - 08:00', disciplina: ' ' }],
      },
    ]).getSchedule(RAFAEL);

    await expect(result).rejects.toThrow('aulas[0].disciplina');
  });

  test('agenda com defeito não atrapalha o login nem a agenda de outro aluno', async () => {
    const data: Json[] = JSON.parse(JSON.stringify(guardians));
    data[0].alunos[1].agenda = 'quebrada';
    const broken = createJsonGuardianRepository(data, 0);

    expect(await broken.signIn('96929456004', '123456')).not.toBeNull();
    expect(await broken.getSchedule(RAFAEL)).toHaveLength(7);
    await expect(broken.getSchedule(12568)).rejects.toThrow(InvalidDataError);
  });
});
