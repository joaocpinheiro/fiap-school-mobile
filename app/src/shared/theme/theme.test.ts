import { darkTheme, lightTheme } from './theme';

/** Contraste entre duas cores `#RRGGBB`, pela fórmula das WCAG 2.x. */
function contrast(first: string, second: string) {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map(start => {
      const value = parseInt(hex.slice(start, start + 2), 16) / 255;
      return value <= 0.03928
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [light, dark] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

test('CA-01: os tokens do tema escuro são os do Figma, sem mudança', () => {
  expect(darkTheme.colors).toEqual({
    background: '#000000',
    surface: '#262626',
    card: '#4D4D4D',
    primary: '#29F4D5',
    brand: '#ED145B',
    violet: '#8D2AFC',
    text: '#FFFFFF',
    textOnPrimary: '#000000',
    textDisabled: '#777777',
    inputLine: '#525252',
    inputLineFilled: '#FFFFFF',
    bullet: '#CCCCCC',
  });
});

test('o tema claro tem os mesmos tokens, espaços, cantos e textos do escuro', () => {
  expect(Object.keys(lightTheme.colors).sort()).toEqual(
    Object.keys(darkTheme.colors).sort(),
  );
  expect(lightTheme.spacing).toBe(darkTheme.spacing);
  expect(lightTheme.borderRadii).toBe(darkTheme.borderRadii);
  expect(lightTheme.textVariants).toBe(darkTheme.textVariants);
});

describe('CA-04: contraste do tema claro', () => {
  const { colors } = lightTheme;

  // Texto (e o `primary`, que é texto em títulos e avisos) sobre cada fundo em que aparece.
  test.each([
    ['text', 'background'],
    ['text', 'surface'],
    ['text', 'card'],
    ['primary', 'background'],
    ['primary', 'surface'],
    ['primary', 'card'],
    ['textOnPrimary', 'primary'],
    ['inputLineFilled', 'background'],
  ] as const)('texto %s sobre %s tem pelo menos 4,5:1', (front, back) => {
    expect(contrast(colors[front], colors[back])).toBeGreaterThanOrEqual(4.5);
  });

  // Linhas, marcadores e enfeites: elementos gráficos pedem 3:1.
  test.each([
    ['inputLine', 'background'],
    ['bullet', 'background'],
    ['brand', 'background'],
    ['violet', 'background'],
  ] as const)('gráfico %s sobre %s tem pelo menos 3:1', (front, back) => {
    expect(contrast(colors[front], colors[back])).toBeGreaterThanOrEqual(3);
  });

  test('o turquesa do Figma não é usado no tema claro', () => {
    expect(Object.values(colors)).not.toContain('#29F4D5');
  });
});
