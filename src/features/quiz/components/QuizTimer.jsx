import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';

export default function QuizTimer({ seconds }) {
  const minutesText = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secondsText = String(seconds % 60).padStart(2, '0');

  return (
    <View accessible accessibilityLabel={`Time left: ${seconds} seconds`} style={styles.timer}>
      <Text style={styles.label}>Time left</Text>
      <Text style={[styles.time, seconds <= 30 && styles.warning]}>
        {minutesText}:{secondsText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: typography.small,
    color: colors.textMuted,
  },
  time: {
    fontFamily: fonts.heading,
    fontSize: typography.label,
    fontVariant: ['tabular-nums'],
    color: colors.onSurface,
  },
  warning: {
    color: colors.danger,
  },
});
