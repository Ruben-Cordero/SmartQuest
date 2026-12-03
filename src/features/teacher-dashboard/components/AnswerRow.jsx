// Dueño: Rubén (T28). Una pregunta del intento: enunciado, respuesta dada y correcta.
// Verde (energy) si acertó, rojo (danger) si no. El ícono acompaña al color.
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, layout, radius, spacing, typography } from '../../../config/theme';

export default function AnswerRow({ answer }) {
  const { number, question, correct, given, expected, explanation } = answer;
  const color = correct ? colors.energy : colors.danger;

  return (
    <View
      style={[styles.row, { borderLeftColor: color }]}
      accessible
      accessibilityLabel={`Question ${number}: ${question}. ${
        correct ? 'Correct' : 'Wrong'
      }. Answer: ${given}.${correct ? '' : ` Correct answer: ${expected}.`}`}
    >
      <View style={styles.header}>
        <Ionicons
          name={correct ? 'checkmark-circle' : 'close-circle'}
          size={typography.title}
          color={color}
        />
        <Text style={styles.question}>
          {number}. {question}
        </Text>
      </View>
      <Text style={[styles.answer, { color }]}>Answer: {given || '—'}</Text>
      {!correct ? <Text style={styles.expected}>Correct answer: {expected}</Text> : null}
      {explanation ? <Text style={styles.explanation}>{explanation}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: spacing.ms,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderLeftWidth: 4,
    borderWidth: layout.borderWidth,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  question: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: typography.body,
    lineHeight: typography.body * 1.4,
    color: colors.text,
  },
  answer: {
    fontFamily: fonts.bodyBold,
    fontSize: typography.body,
  },
  expected: {
    fontFamily: fonts.bodyBold,
    fontSize: typography.body,
    color: colors.energy,
  },
  explanation: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    lineHeight: typography.body * 1.4,
    color: colors.textMuted,
  },
});
