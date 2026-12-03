import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, layout, radius, spacing, typography } from '../../../config/theme';

const feedbackLabels = { correct: 'Correct answer', incorrect: 'Incorrect answer' };

export default function OptionButton({ text, selected, disabled, feedback, onPress }) {
  const label = feedbackLabels[feedback];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ? `${text}. ${label}` : text}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        selected && styles.selected,
        feedback && styles[feedback],
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.text}>{text}</Text>
      {label ? <Text style={[styles.label, styles[feedback]]}>{label}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: layout.minTouchSize,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    backgroundColor: colors.surfaceAlt,
    borderWidth: layout.borderWidth,
    borderColor: colors.textMuted,
    borderRadius: radius.md,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  correct: {
    borderColor: colors.success,
    color: colors.success,
  },
  incorrect: {
    borderColor: colors.error,
    color: colors.error,
  },
  pressed: {
    opacity: 0.8,
  },
  text: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.onSurface,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: typography.small,
  },
});
