/**
 * Tokens de design (Restyle), com os valores do Figma do desafio.
 * Regra: telas e componentes usam estes nomes, nunca cor, espaço ou fonte "na mão".
 */
import { createTheme } from '@shopify/restyle';

// O nome do arquivo .ttf é igual ao nome PostScript da fonte, então o mesmo valor serve para
// Android e iOS. O peso vem do arquivo: não combinar com `fontWeight`.
export const fonts = {
  regular: 'Montserrat-Regular',
  medium: 'Montserrat-Medium',
  semiBold: 'Montserrat-SemiBold',
  bold: 'Montserrat-Bold',
} as const;

const palette = {
  black: '#000000',
  gray900: '#262626',
  gray700: '#4D4D4D',
  gray600: '#525252',
  gray500: '#777777',
  gray200: '#CCCCCC',
  white: '#FFFFFF',
  turquoise: '#29F4D5',
  pink: '#ED145B',
  violet: '#8D2AFC',
  // Só no tema claro, que é uma proposta de design: o Figma não tem esse tema (spec 010).
  gray100: '#F2F2F2',
  gray150: '#E6E6E6',
  gray250: '#C8C8C8',
  gray400: '#8C8C8C',
  gray450: '#737373',
  // O turquesa do Figma tem 1,4:1 no branco: este é o mesmo matiz, escuro o bastante para 4,5:1.
  darkTurquoise: '#067464',
} as const;

/**
 * Quanto a fonte do sistema pode crescer onde a altura é a do Figma (campo do dia, lista de dias,
 * rodapé). Acima disso o texto vazaria da caixa.
 */
export const maxFontScale = 1.2;

function textStyle(
  fontFamily: string,
  fontSize: number,
  lineHeight: number,
  color: 'text' | 'primary' | 'textOnPrimary' = 'text',
) {
  // includeFontPadding: o Android soma um respiro acima e abaixo do texto que o Figma não tem.
  return { fontFamily, fontSize, lineHeight, color, includeFontPadding: false };
}

/** Os nomes das cores do tema. Cada modo dá um valor para cada nome. */
type ThemeColors = Record<
  | 'background'
  | 'surface'
  | 'card'
  | 'primary'
  | 'brand'
  | 'violet'
  | 'text'
  | 'textOnPrimary'
  | 'textDisabled'
  | 'inputLine'
  | 'inputLineFilled'
  | 'bullet',
  string
>;

const darkColors: ThemeColors = {
  background: palette.black,
  surface: palette.gray900,
  card: palette.gray700,
  primary: palette.turquoise,
  brand: palette.pink,
  violet: palette.violet,
  text: palette.white,
  textOnPrimary: palette.black,
  textDisabled: palette.gray500,
  inputLine: palette.gray600,
  inputLineFilled: palette.white,
  bullet: palette.gray200,
};

/** Tema escuro: o do Figma. É o padrão quando o celular não informa o modo. */
export const darkTheme = createTheme({
  colors: darkColors,
  // O nome do token é o próprio valor do Figma (px do quadro de 414 de largura = dp/pt no app),
  // para conferir layout e código lado a lado.
  spacing: {
    0: 0,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    11: 11,
    12: 12,
    13: 13,
    16: 16,
    18: 18,
    20: 20,
    24: 24,
    25: 25,
    28: 28,
    32: 32,
    36: 36,
    40: 40,
    48: 48,
    64: 64,
    80: 80,
    100: 100,
  },
  borderRadii: {
    0: 0,
    3: 3,
    8: 8,
  },
  // Tamanho e altura de linha das camadas de texto do Figma. A altura é explícita porque a
  // padrão muda entre Android e iOS.
  textVariants: {
    defaults: textStyle(fonts.regular, 16, 20),
    bodyMedium: textStyle(fonts.medium, 16, 20),
    caption: textStyle(fonts.regular, 12, 15),
    compact: textStyle(fonts.medium, 12, 15),
    tabLabel: textStyle(fonts.bold, 10, 12),
    lessonSubject: textStyle(fonts.semiBold, 16, 20),
    title: textStyle(fonts.regular, 24, 29),
    titleStrong: textStyle(fonts.bold, 24, 29),
    termTitle: textStyle(fonts.bold, 16, 20, 'primary'),
    closeAction: textStyle(fonts.bold, 16, 20, 'primary'),
    sectionTitle: textStyle(fonts.bold, 20, 24, 'primary'),
    fieldLabel: textStyle(fonts.regular, 20, 24),
    fieldValue: textStyle(fonts.regular, 32, 39),
    feedback: textStyle(fonts.medium, 16, 20, 'primary'),
    button: textStyle(fonts.medium, 20, 24, 'textOnPrimary'),
  },
});

export type Theme = typeof darkTheme;

/** Tema claro (spec 010): as mesmas medidas e textos, com as cores trocadas. */
export const lightTheme: Theme = {
  ...darkTheme,
  colors: {
    background: palette.white,
    surface: palette.gray100,
    card: palette.gray150,
    primary: palette.darkTurquoise,
    brand: palette.pink,
    violet: palette.violet,
    text: palette.black,
    textOnPrimary: palette.white,
    textDisabled: palette.gray250,
    inputLine: palette.gray400,
    inputLineFilled: palette.black,
    bullet: palette.gray450,
  },
};

/**
 * Espaços, cantos e fontes, que são iguais nos dois temas, para os `StyleSheet`. A cor depende do
 * modo: ler sempre do `useTheme`, dentro do componente.
 */
export const theme = darkTheme;
