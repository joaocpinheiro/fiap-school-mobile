/** Componentes base: aceitam os tokens do tema como props (ex.: `padding="m"`, `variant="title"`). */
import { createBox, createText } from '@shopify/restyle';
import type { Theme } from '../theme';

export const Box = createBox<Theme>();
export const Text = createText<Theme>();
export { Logo } from './Logo';
