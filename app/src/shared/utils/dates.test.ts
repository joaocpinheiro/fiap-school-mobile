import { parseIsoDate } from './dates';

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
