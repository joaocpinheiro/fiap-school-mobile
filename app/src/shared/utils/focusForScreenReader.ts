import { AccessibilityInfo, Platform, type HostInstance } from 'react-native';

// O TalkBack ignora o pedido feito junto com a mudança da tela: é preciso esperar um instante.
const FOCUS_DELAY_MS = 100;

/**
 * Leva o leitor de tela até o elemento. Sem leitor ligado, nada muda. Devolve uma função que cancela
 * o pedido, para quando a tela mudar antes.
 */
export function focusForScreenReader(element: HostInstance | null) {
  if (!element) {
    return undefined;
  }
  const timer = setTimeout(
    () =>
      AccessibilityInfo.sendAccessibilityEvent(
        element,
        // "viewHoverEnter" é o evento de passar o dedo por cima, que o TalkBack segue na hora.
        // No iPhone, só "focus" existe.
        Platform.OS === 'android' ? 'viewHoverEnter' : 'focus',
      ),
    FOCUS_DELAY_MS,
  );
  return () => clearTimeout(timer);
}
