import { useTheme } from '@shopify/restyle';
import type { Ref } from 'react';
import {
  StyleSheet,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import type { Theme } from '../../../shared/theme';
import { Box, Text } from '../../../shared/ui';

type Props = Omit<TextInputProps, 'style' | 'value'> & {
  label: string;
  value: string;
  ref?: Ref<TextInputInstance>;
};

/** Campo do login: rótulo e texto centralizados sobre uma linha, que acende quando há valor. */
export function UnderlinedField({ label, value, ...inputProps }: Props) {
  const { colors, textVariants } = useTheme<Theme>();

  return (
    <Box
      borderBottomWidth={1}
      borderColor={value ? 'inputLineFilled' : 'inputLine'}
    >
      {/* O campo já é lido pelo leitor de tela com este nome; esconder evita repetir. */}
      <Text variant="fieldLabel" textAlign="center" aria-hidden>
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        // O texto já tem 32 px: limitar a ampliação evita cortar o CPF em telas estreitas.
        maxFontSizeMultiplier={1.2}
        selectionColor={colors.primary}
        cursorColor={colors.primary}
        keyboardAppearance="dark"
        style={[
          styles.input,
          {
            fontFamily: textVariants.fieldValue.fontFamily,
            fontSize: textVariants.fieldValue.fontSize,
            color: colors.text,
          },
        ]}
        {...inputProps}
      />
    </Box>
  );
}

const styles = StyleSheet.create({
  input: {
    // 25 acima + 39 do texto + 7, mais 1 da linha: 72, como no Figma. A área toda é tocável.
    height: 71,
    paddingTop: 25,
    paddingBottom: 7,
    paddingHorizontal: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
});
