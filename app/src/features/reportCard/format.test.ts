import {
  formatAbsences,
  formatGrade,
  formatTermTitle,
  formatYearLabel,
} from './format';

describe('formatGrade', () => {
  test.each([
    [9.5, '9,5'],
    [8, '8,0'],
    [10, '10,0'],
    [0, '0,0'],
    [7.25, '7,3'],
  ])('nota %p vira "%s"', (grade, text) => {
    expect(formatGrade(grade)).toBe(text);
  });

  test('CA-04: sem nota vira "-"', () => {
    expect(formatGrade(null)).toBe('-');
  });
});

describe('formatAbsences', () => {
  test('CA-04: zero falta é "0", e não "-"', () => {
    expect(formatAbsences(0)).toBe('0');
    expect(formatAbsences(4)).toBe('4');
  });

  test('CA-04: sem lançamento vira "-"', () => {
    expect(formatAbsences(null)).toBe('-');
  });
});

test('o ano e o trimestre são escritos como no Figma', () => {
  expect(formatYearLabel({ className: '7EF', year: 2025 })).toBe('7EF - 2025');
  expect(formatTermTitle(2)).toBe('2º TRIMESTRE');
});
