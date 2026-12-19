import { useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  type TextInputInstance,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../shared/theme';
import { Box, Logo, Text } from '../../shared/ui';
import { useKeyboardVisible } from '../../shared/utils/useKeyboardVisible';
import { SubmitButton } from './components/SubmitButton';
import { UnderlinedField } from './components/UnderlinedField';
import { useShake } from './useShake';
import { useSignInForm } from './useSignInForm';

/**
 * No iOS, um campo de senha seguido de um login oferece o alerta "Save Password?", que cobre o app
 * (e os testes E2E, que não enxergam alertas do sistema). `oneTimeCode` desliga a oferta. No Android,
 * o preenchimento automático da senha continua ligado.
 */
const passwordAutofill = Platform.select({
  ios: { autoComplete: 'off', textContentType: 'oneTimeCode' },
  default: { autoComplete: 'current-password' },
} as const);

export function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { shakeStyle, shake } = useShake();
  const form = useSignInForm({ onFailure: shake });
  const passwordRef = useRef<TextInputInstance>(null);
  const keyboardVisible = useKeyboardVisible();

  // O botão sobe com o teclado e, em telas menores, cobriria a senha. Enquanto o teclado está
  // aberto, o espaço em volta do logo diminui para tudo caber; ao fechar, volta ao Figma.
  const logoSpacing = keyboardVisible
    ? { paddingTop: theme.spacing[16], paddingBottom: theme.spacing[32] }
    : { paddingTop: theme.spacing[100], paddingBottom: theme.spacing[80] };

  return (
    // O app desenha atrás das barras do sistema, então nem no Android a janela encolhe
    // sozinha com o teclado: "padding" é necessário nas duas plataformas.
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { paddingTop: insets.top }]}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Animated.View entering={FadeInDown.duration(600)}>
          <Box testID="sign-in-logo" alignItems="center" style={logoSpacing}>
            <Logo width={306} height={49} />
          </Box>
        </Animated.View>

        <Animated.View
          entering={FadeIn.delay(300).duration(400)}
          style={[styles.fields, shakeStyle]}
        >
          <UnderlinedField
            label="CPF"
            value={form.cpf}
            onChangeText={form.changeCpf}
            editable={!form.submitting}
            keyboardType="number-pad"
            autoComplete="username"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <UnderlinedField
            ref={passwordRef}
            label="SENHA"
            value={form.password}
            onChangeText={form.changePassword}
            editable={!form.submitting}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            {...passwordAutofill}
            returnKeyType="go"
            onSubmitEditing={form.submit}
          />
        </Animated.View>

        {form.error && (
          <Animated.View
            entering={FadeIn}
            role="alert"
            accessibilityLiveRegion="polite"
          >
            <Text
              variant="feedback"
              textAlign="center"
              marginTop={32}
              marginBottom={24}
            >
              {form.error}
            </Text>
          </Animated.View>
        )}
      </ScrollView>

      <SubmitButton
        label="FAZER LOGIN"
        loading={form.submitting}
        disabled={!form.canSubmit}
        onPress={form.submit}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  fields: {
    gap: theme.spacing[40],
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing[48],
  },
});
