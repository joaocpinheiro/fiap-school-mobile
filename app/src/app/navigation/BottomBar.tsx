import { useTheme } from '@shopify/restyle';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useEffect, type ComponentType } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { maxFontScale, type Theme } from '../../shared/theme';
import { Box, CalendarIcon, ReportIcon } from '../../shared/ui';

const ICON_SIZE = 24;
const TRANSITION_MS = 200;

type IconProps = { size: number; color: string };
type Tab = {
  label: string;
  accessibilityLabel: string;
  Icon: ComponentType<IconProps>;
};

const TABS: Record<string, Tab> = {
  Schedule: {
    label: 'AGENDA',
    accessibilityLabel: 'Agenda',
    Icon: CalendarIcon,
  },
  ReportCard: {
    label: 'BOLETIM',
    accessibilityLabel: 'Boletim',
    Icon: ReportIcon,
  },
};

type ItemProps = {
  tab: Tab;
  focused: boolean;
  onPress: () => void;
};

function BarItem({ tab, focused, onPress }: ItemProps) {
  const { colors, textVariants } = useTheme<Theme>();
  const progress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(focused ? 1 : 0, { duration: TRANSITION_MS });
  }, [focused, progress]);

  // Dois ícones empilhados, um em cada cor, trocados por opacidade: o SVG não anima a cor sozinho.
  const activeIconStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const inactiveIconStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
  }));
  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [colors.text, colors.primary],
    ),
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={tab.accessibilityLabel}
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      style={styles.item}
    >
      <Box width={ICON_SIZE} height={ICON_SIZE}>
        <Animated.View style={[styles.iconLayer, inactiveIconStyle]}>
          <tab.Icon size={ICON_SIZE} color={colors.text} />
        </Animated.View>
        <Animated.View style={[styles.iconLayer, activeIconStyle]}>
          <tab.Icon size={ICON_SIZE} color={colors.primary} />
        </Animated.View>
      </Box>
      <Animated.Text
        aria-hidden
        maxFontSizeMultiplier={maxFontScale}
        style={[
          {
            fontFamily: textVariants.tabLabel.fontFamily,
            fontSize: textVariants.tabLabel.fontSize,
            lineHeight: textVariants.tabLabel.lineHeight,
          },
          styles.label,
          labelStyle,
        ]}
      >
        {tab.label}
      </Animated.Text>
    </Pressable>
  );
}

/**
 * Rodapé do Figma: duas abas, cada uma com metade da largura. A navegação (foco, toque e
 * leitor de tela) é a do React Navigation; só o desenho é nosso.
 */
export function BottomBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <Box
      backgroundColor="surface"
      flexDirection="row"
      accessibilityRole="tablist"
      // O app desenha atrás da barra de gestos: o rodapé a cobre com a mesma cor.
      style={{ paddingBottom: insets.bottom }}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;

        function handlePress() {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        }

        return (
          <BarItem
            key={route.key}
            tab={TABS[route.name]}
            focused={focused}
            onPress={handlePress}
          />
        );
      })}
    </Box>
  );
}

const styles = StyleSheet.create({
  // 12 acima do ícone, 4 entre ele e o texto e 12 abaixo: 64 no total, como no Figma.
  item: {
    flex: 1,
    height: 64,
    paddingTop: 12,
    alignItems: 'center',
  },
  iconLayer: { ...StyleSheet.absoluteFill },
  label: { marginTop: 4, includeFontPadding: false },
});
