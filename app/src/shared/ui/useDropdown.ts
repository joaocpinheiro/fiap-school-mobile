import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  type HostInstance,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { focusForScreenReader } from '../utils/focusForScreenReader';

// A lista começa 7 abaixo do campo.
const LIST_GAP = 7;
// Cerca de duas opções e meia: dá para escolher e para ver que a lista continua.
const MIN_LIST_HEIGHT = 96;

/**
 * O que toda lista suspensa precisa: abrir e fechar, saber onde começar e até onde ir, e fechar
 * com o botão voltar do Android ou ao sair da aba. A tela liga o resultado ao campo, à área de
 * rolagem e à área que contém a lista.
 */
export function useDropdown() {
  const [open, setOpen] = useState(false);
  const [areaHeight, setAreaHeight] = useState(0);
  const [listTop, setListTop] = useState(0);
  const triggerTop = useRef(0);
  const triggerBottom = useRef(0);
  const contentHeight = useRef(0);
  const scrollOffset = useRef(0);
  const scrollView = useRef<ScrollViewInstance>(null);
  const trigger = useRef<HostInstance>(null);
  const focusTrigger = useRef(false);

  const close = useCallback(() => {
    focusTrigger.current = true;
    setOpen(false);
  }, []);

  // Fechou pela lista: o leitor de tela volta ao campo. Ao trocar de aba, não, porque a pessoa já
  // está em outro lugar.
  useEffect(() => {
    const shouldFocus = !open && focusTrigger.current;
    focusTrigger.current = false;
    return shouldFocus ? focusForScreenReader(trigger.current) : undefined;
  }, [open]);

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
        close();
        return true;
      },
    );
    return () => subscription.remove();
  }, [open, close]);

  /**
   * Em tela pequena com fonte grande, o cabeçalho ocupa quase tudo, e a lista abriria sem altura.
   * O campo sobe para o alto da área, até onde a rolagem permite.
   */
  function makeRoomForList() {
    const listTopNow = triggerBottom.current + LIST_GAP - scrollOffset.current;
    if (areaHeight - listTopNow >= MIN_LIST_HEIGHT) {
      return;
    }
    const target = Math.min(
      triggerTop.current - LIST_GAP,
      contentHeight.current - areaHeight,
    );
    if (target > scrollOffset.current) {
      scrollView.current?.scrollTo({ y: target, animated: false });
      scrollOffset.current = target;
    }
  }

  function toggle() {
    if (open) {
      close();
      return;
    }
    makeRoomForList();
    // A tela não rola com a lista aberta, então esta posição vale até ela fechar.
    setListTop(triggerBottom.current + LIST_GAP - scrollOffset.current);
    setOpen(true);
  }

  return {
    open,
    close,
    toggle,
    listTop,
    /** Em telas pequenas a lista não passa do rodapé. */
    listMaxHeight: Math.max(areaHeight - listTop, 0),
    /** Para o campo que abre a lista. */
    triggerRef: trigger,
    onTriggerLayout: (event: LayoutChangeEvent) => {
      const { y, height } = event.nativeEvent.layout;
      triggerTop.current = y;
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
      ref: scrollView,
      accessibilityElementsHidden: open,
      importantForAccessibility: open
        ? ('no-hide-descendants' as const)
        : ('auto' as const),
      scrollEnabled: !open,
      scrollEventThrottle: 16,
      onContentSizeChange: (_width: number, height: number) => {
        contentHeight.current = height;
      },
      onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        scrollOffset.current = event.nativeEvent.contentOffset.y;
      },
    },
  };
}
