import { formatDayLabel, parseIsoDate, toIsoDate } from './dates';

test('lê o texto por partes', () => {
  expect(parseIsoDate('2025-03-17')).toEqual({ year: 2025, month: 3, day: 17 });
});

test('aceita 29 de fevereiro só em ano bissexto', () => {
  expect(parseIsoDate('2024-02-29')).not.toBeNull();
  expect(parseIsoDate('2025-02-29')).toBeNull();
});

test.each([
  '2025-13-01',
  '2025-00-10',
  '2025-04-31',
  '2025-3-17',
  '17/03/2025',
  '',
])('rejeita "%s"', text => {
  expect(parseIsoDate(text)).toBeNull();
});

describe('formatDayLabel', () => {
  test.each([
    ['2025-03-16', '16 de março, domingo'],
    ['2025-03-17', '17 de março, segunda-feira'],
    ['2025-03-18', '18 de março, terça-feira'],
    ['2025-03-19', '19 de março, quarta-feira'],
    ['2025-03-20', '20 de março, quinta-feira'],
    ['2025-03-21', '21 de março, sexta-feira'],
    ['2025-03-22', '22 de março, sábado'],
  ])('escreve %s como no Figma', (iso, label) => {
    expect(formatDayLabel(iso)).toBe(label);
  });

  test('não coloca zero à esquerda no dia', () => {
    expect(formatDayLabel('2025-12-05')).toBe('5 de dezembro, sexta-feira');
  });

  test('data que não existe volta como veio', () => {
    expect(formatDayLabel('2025-02-30')).toBe('2025-02-30');
  });
});

describe('toIsoDate', () => {
  test('usa o dia do aparelho, com zeros à esquerda', () => {
    expect(toIsoDate(new Date(2025, 2, 7, 23, 59))).toBe('2025-03-07');
  });
});
