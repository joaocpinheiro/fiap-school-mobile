import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

// A lista começa 7 abaixo do campo.
const LIST_GAP = 7;

/**
 * O que toda lista suspensa precisa: abrir e fechar, saber onde começar e até onde ir, e fechar
 * com o botão voltar do Android ou ao sair da aba. A tela liga o resultado ao campo, à área de
 * rolagem e à área que contém a lista.
 */
export function useDropdown() {
  const [open, setOpen] = useState(false);
  const [areaHeight, setAreaHeight] = useState(0);
  const [listTop, setListTop] = useState(0);
  const triggerBottom = useRef(0);
  const scrollOffset = useRef(0);

  // A tela continua montada ao trocar de aba: sem isto, a lista ficaria aberta, escondida,
  // e o botão voltar do Android a fecharia em vez de sair da tela.
  useFocusEffect(useCallback(() => () => setOpen(false), []));

  useEffect(() => {
    if (!open) {
      return;
    }
    // O botão voltar do Android fecha a lista, em vez de sair da tela.
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setOpen(false);
        return true;
      },
    );
    return () => subscription.remove();
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  function toggle() {
    if (!open) {
      // A tela não rola com a lista aberta, então esta posição vale até ela fechar.
      setListTop(triggerBottom.current + LIST_GAP - scrollOffset.current);
    }
    setOpen(current => !current);
  }

  return {
    open,
    close,
    toggle,
    listTop,
    /** Em telas pequenas a lista não passa do rodapé. */
    listMaxHeight: Math.max(areaHeight - listTop, 0),
    /** Para o campo que abre a lista. */
    onTriggerLayout: (event: LayoutChangeEvent) => {
      const { y, height } = event.nativeEvent.layout;
      triggerBottom.current = y + height;
    },
    /** Para a área que contém a rolagem e a lista. */
    onAreaLayout: (event: LayoutChangeEvent) =>
      setAreaHeight(event.nativeEvent.layout.height),
    /**
     * Para a área rolável, que trava enquanto a lista está aberta e sai do caminho do leitor de tela:
     * a primeira propriedade vale para o iPhone, e a segunda, para o Android.
     */
    scrollProps: {
      accessibilityElementsHidden: open,
      importantForAccessibility: open
        ? ('no-hide-descendants' as const)
        : ('auto' as const),
      scrollEnabled: !open,
      scrollEventThrottle: 16,
      onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        scrollOffset.current = event.nativeEvent.contentOffset.y;
      },
    },
  };
}
