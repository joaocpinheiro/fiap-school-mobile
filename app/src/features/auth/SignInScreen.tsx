import { useRef } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  type TextInputInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../shared/theme';
import { Box, Logo, Text } from '../../shared/ui';
import { SubmitButton } from './components/SubmitButton';
import { UnderlinedField } from './components/UnderlinedField';
import { useSignInForm } from './useSignInForm';

export function SignInScreen() {
  const insets = useSafeAreaInsets();
  const form = useSignInForm();
  const passwordRef = useRef<TextInputInstance>(null);

  return (
    // O app desenha atrás das barras do sistema, então nem no Android a janela encolhe
    // sozinha com o teclado: "padding" é necessário nas duas plataformas.
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + theme.spacing.xxxl },
        ]}
      >
        <Box alignItems="center" marginBottom="xxxl">
          <Logo width={306} />
        </Box>

        <Box gap="xl">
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
            autoComplete="current-password"
            returnKeyType="go"
            onSubmitEditing={form.submit}
          />
        </Box>

        {form.error && (
          <Box marginVertical="l" role="alert" accessibilityLiveRegion="polite">
            <Text variant="feedback" textAlign="center">
              {form.error}
            </Text>
          </Box>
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
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.xxl,
  },
});
