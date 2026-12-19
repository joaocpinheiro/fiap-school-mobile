import { theme } from '../../shared/theme';
import { logoSizes } from '../../shared/ui';

type Screen = {
  width: number;
  height: number;
  /** Altura da barra de status. */
  topInset: number;
};

// No login, o logo começa a 100 do topo. No cabeçalho, a 16 do topo e a 16 da esquerda (Figma).
const SIGN_IN_TOP = theme.spacing[100];
const HEADER_INSET = theme.spacing[16];

/**
 * Quanto o logo anda e encolhe para ir do meio da tela até o lugar dele na tela que vai aparecer.
 * A conta é pelo centro do logo, que é de onde o React Native aplica a escala.
 */
export function logoDestination(
  signedIn: boolean,
  { width, height, topInset }: Screen,
) {
  if (signedIn) {
    const { small, large } = logoSizes;
    return {
      translateX: HEADER_INSET + small.width / 2 - width / 2,
      translateY: topInset + HEADER_INSET + small.height / 2 - height / 2,
      scale: small.width / large.width,
    };
  }
  return {
    translateX: 0,
    translateY:
      topInset + SIGN_IN_TOP + logoSizes.large.height / 2 - height / 2,
    scale: 1,
  };
}
