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
} as const;

export const theme = createTheme({
  colors: {
    background: palette.black,
    surface: palette.gray900,
    card: palette.gray700,
    primary: palette.turquoise,
    brand: palette.pink,
    text: palette.white,
    textOnPrimary: palette.black,
    textDisabled: palette.gray500,
    inputLine: palette.gray600,
    inputLineFilled: palette.white,
    bullet: palette.gray200,
  },
  spacing: {
    none: 0,
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 40,
    xxl: 48,
    xxxl: 80,
  },
  borderRadii: {
    none: 0,
    m: 8,
  },
  textVariants: {
    defaults: {
      fontFamily: fonts.regular,
      fontSize: 16,
      color: 'text',
    },
    title: {
      fontFamily: fonts.regular,
      fontSize: 24,
      color: 'text',
    },
    titleStrong: {
      fontFamily: fonts.bold,
      fontSize: 24,
      color: 'text',
    },
    bodyMedium: {
      fontFamily: fonts.medium,
      fontSize: 16,
      color: 'text',
    },
    caption: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: 'text',
    },
    sectionTitle: {
      fontFamily: fonts.bold,
      fontSize: 20,
      color: 'primary',
    },
    fieldLabel: {
      fontFamily: fonts.regular,
      fontSize: 20,
      color: 'text',
    },
    fieldValue: {
      fontFamily: fonts.regular,
      fontSize: 32,
      color: 'text',
    },
    feedback: {
      fontFamily: fonts.medium,
      fontSize: 16,
      color: 'primary',
    },
    button: {
      fontFamily: fonts.medium,
      fontSize: 20,
      color: 'textOnPrimary',
    },
  },
});

export type Theme = typeof theme;
