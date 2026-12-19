import { Text } from '../../../shared/ui';

/** Dia sem aulas (fim de semana, feriado). */
export function EmptyDay() {
  return (
    <Text variant="fieldLabel" textAlign="center" marginTop={24}>
      Sem aulas neste dia
    </Text>
  );
}
