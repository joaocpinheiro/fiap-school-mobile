import { useTheme } from '@shopify/restyle';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Line,
  LinearGradient,
  Polygon,
  Stop,
} from 'react-native-svg';
import type { Theme } from '../../../shared/theme';

/*
 * Ilustração do "sem aulas". O Figma traz uma imagem de 328 × 290 px, que ficaria borrada nas
 * telas de 3x. Este vetor foi refeito a partir dela: as posições, os tamanhos e as cores foram
 * medidos nos pixels da imagem (o quadro do Figma mostra só os 208 de cima).
 */
export const NO_CLASSES_ART_SIZE = { width: 328, height: 208 };

// Círculo listrado: diâmetro de 133 e listras a 45°, uma a cada 11 de largura.
const STRIPED = { x: 99.5, y: 85, radius: 66.75 };
const STRIPE_STEP = 11;
const STRIPE_WIDTH = 5 / Math.SQRT2;
// As listras são retas do tipo x + y = c; estes são os valores de c que cruzam o círculo.
const STRIPE_OFFSETS = Array.from(
  { length: 18 },
  (_, k) => 90 + k * STRIPE_STEP,
);

type Bar = { from: [number, number]; to: [number, number]; width: number };
const BARS: Bar[] = [
  { from: [262.1, 150.4], to: [292.1, 120.4], width: 7 },
  { from: [39.6, 158.5], to: [62.2, 135.9], width: 5 },
  { from: [274.2, 36.2], to: [287.2, 23.2], width: 3 },
];

export function NoClassesArt() {
  const { colors } = useTheme<Theme>();

  return (
    <Svg
      width={NO_CLASSES_ART_SIZE.width}
      height={NO_CLASSES_ART_SIZE.height}
      viewBox={`0 0 ${NO_CLASSES_ART_SIZE.width} ${NO_CLASSES_ART_SIZE.height}`}
      // Só enfeite: o texto logo abaixo já diz tudo.
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Defs>
        {/* O losango some aos poucos do canto de cima à esquerda para o de baixo à direita. */}
        <LinearGradient
          id="diamondFade"
          gradientUnits="userSpaceOnUse"
          x1="183.75"
          y1="62.25"
          x2="279.25"
          y2="157.75"
        >
          <Stop offset="0" stopColor={colors.primary} stopOpacity="1" />
          <Stop offset="1" stopColor={colors.primary} stopOpacity="0" />
        </LinearGradient>
        <ClipPath id="stripedCircle">
          <Circle cx={STRIPED.x} cy={STRIPED.y} r={STRIPED.radius} />
        </ClipPath>
      </Defs>

      <Polygon
        points="231,13 328,110 231,207 136,110"
        fill="url(#diamondFade)"
      />
      <Circle cx={167} cy={68.5} r={32.25} fill={colors.brand} />
      {/* As listras ficam por cima do círculo rosa, como no Figma. */}
      {STRIPE_OFFSETS.map(offset => (
        <Line
          key={offset}
          x1={offset}
          y1={0}
          x2={0}
          y2={offset}
          stroke={colors.violet}
          strokeWidth={STRIPE_WIDTH}
          clipPath="url(#stripedCircle)"
        />
      ))}

      {BARS.map(bar => (
        <Line
          key={bar.from.join(',')}
          x1={bar.from[0]}
          y1={bar.from[1]}
          x2={bar.to[0]}
          y2={bar.to[1]}
          stroke={colors.primary}
          strokeWidth={bar.width}
          strokeLinecap="round"
        />
      ))}
      <Circle cx={186.5} cy={13.5} r={3.5} fill={colors.primary} />
      <Circle cx={18} cy={125.5} r={4.75} fill={colors.brand} />
      <Circle cx={165.5} cy={166} r={3.4} fill={colors.brand} />
    </Svg>
  );
}
