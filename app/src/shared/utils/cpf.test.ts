import { cpfDigits, formatCpf, isCpfComplete } from './cpf';

describe('CA-01: máscara de CPF', () => {
  test.each([
    ['', ''],
    ['969', '969'],
    ['9692', '969.2'],
    ['969294', '969.294'],
    ['9692945', '969.294.5'],
    ['969294560', '969.294.560'],
    ['9692945600', '969.294.560-0'],
    ['96929456004', '969.294.560-04'],
  ])('"%s" vira "%s"', (typed, expected) => {
    expect(formatCpf(typed)).toBe(expected);
  });

  test('ignora letras e números além do 11º', () => {
    expect(formatCpf('969a294b5600499')).toBe('969.294.560-04');
  });

  test('aceita CPF colado já com a máscara', () => {
    expect(formatCpf('969.294.560-04')).toBe('969.294.560-04');
    expect(cpfDigits('969.294.560-04')).toBe('96929456004');
  });

  test('só está completo com 11 números', () => {
    expect(isCpfComplete('969.294.560-0')).toBe(false);
    expect(isCpfComplete('969.294.560-04')).toBe(true);
  });
});
