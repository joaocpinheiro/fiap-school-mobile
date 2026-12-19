import { Image } from 'react-native';
import logo from '../../../assets/images/logo.png';

// Proporção do arquivo original (250 × 40).
const ASPECT_RATIO = 250 / 40;

export function Logo({ width }: { width: number }) {
  return (
    <Image
      source={logo}
      style={{ width, height: width / ASPECT_RATIO }}
      accessible
      accessibilityRole="image"
      accessibilityLabel="FIAP School"
    />
  );
}
