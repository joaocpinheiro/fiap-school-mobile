import { Box, Text } from '../../shared/ui';

export function ReportCardScreen() {
  return (
    <Box flex={1} backgroundColor="background">
      <Text
        variant="sectionTitle"
        accessibilityRole="header"
        textAlign="center"
        marginTop={64}
      >
        BOLETIM
      </Text>
    </Box>
  );
}
