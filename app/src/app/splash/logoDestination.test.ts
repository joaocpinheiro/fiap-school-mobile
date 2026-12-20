import { logoDestination } from './logoDestination';

// Tela do Figma (414 × 736) com uma barra de status de 40 por cima.
const screen = { width: 414, height: 776, topInset: 40 };

test('CA-02: sem sessão, o logo sobe até o lugar dele no login, do mesmo tamanho', () => {
  const { translateX, translateY, scale } = logoDestination(false, screen);

  // Centro final: 40 da barra + 100 do Figma + metade dos 49 de altura.
  expect(screen.height / 2 + translateY).toBe(164.5);
  expect(translateX).toBe(0);
  expect(scale).toBe(1);
});

test('CA-02: com sessão, o logo encolhe até o lugar dele no cabeçalho', () => {
  const { translateX, translateY, scale } = logoDestination(true, screen);

  // Centro final: logo de 100 × 16, a 16 da esquerda e a 16 da barra de status.
  expect(screen.width / 2 + translateX).toBe(66);
  expect(screen.height / 2 + translateY).toBe(64);
  expect(306 * scale).toBeCloseTo(100);
});
