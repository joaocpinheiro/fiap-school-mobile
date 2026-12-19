import { AppHeader, Box, Text } from '../../shared/ui';

export function ScheduleScreen() {
  return (
    <Box flex={1} backgroundColor="background">
      <AppHeader />
      <Text
        variant="sectionTitle"
        accessibilityRole="header"
        textAlign="center"
        marginTop={64}
      >
        AGENDA
      </Text>
    </Box>
  );
}
