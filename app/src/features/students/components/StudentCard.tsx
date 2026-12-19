import { Pressable } from 'react-native';
import type { Student } from '../../../shared/data';
import { Box, Text } from '../../../shared/ui';

type Props = {
  student: Student;
  selected: boolean;
  onPress: () => void;
};

/** Um aluno da lista de escolha. O cartão inteiro é o botão. */
export function StudentCard({ student, selected, onPress }: Props) {
  const fullName = `${student.firstName} ${student.lastName}`;
  const details = `${student.className} - RM ${student.rm} - ${student.period}`;

  return (
    <Pressable
      accessibilityRole="button"
      // Os dois textos viram uma frase só: no iPhone o botão é um elemento único para o E2E.
      accessibilityLabel={`${fullName}, ${details}`}
      accessibilityState={{ selected }}
      onPress={onPress}
    >
      <Box backgroundColor="card" borderRadius={8} padding={16} gap={18}>
        {/* Maiúsculas só no estilo: o leitor de tela lê o nome normal, sem soletrar. */}
        <Text variant="bodyMedium" textTransform="uppercase">
          {fullName}
        </Text>
        <Text>{details}</Text>

        {/* A borda de seleção é desenhada por cima, por dentro do cartão: não empurra os textos. */}
        {selected && (
          <Box
            pointerEvents="none"
            position="absolute"
            top={0}
            bottom={0}
            left={0}
            right={0}
            borderRadius={8}
            borderWidth={1}
            borderColor="primary"
          />
        )}
      </Box>
    </Pressable>
  );
}
