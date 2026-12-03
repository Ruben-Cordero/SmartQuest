import { StyleSheet, Text } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import { SpaceCard } from '../../../shared/components/space';

function findOptionText(question, optionId) {
  if (optionId == null) return undefined;
  return question?.opciones?.find((option) => String(option.id) === String(optionId))?.texto;
}

export default function FeedbackItem({ number, question, feedback }) {
  const selected =
    feedback?.opcionSeleccionadaTexto ||
    findOptionText(question, feedback?.opcionSeleccionadaId) ||
    (feedback?.opcionSeleccionadaId === null ? 'No answer' : 'Unavailable');
  const correct =
    feedback?.opcionCorrectaTexto ||
    findOptionText(question, feedback?.opcionCorrectaId) ||
    'Unavailable';
  const correctAnswer = feedback?.acerto === true;
  const incorrectAnswer = feedback?.acerto === false;

  return (
    <SpaceCard style={styles.card}>
      <Text
        style={[
          styles.status,
          correctAnswer && styles.correct,
          incorrectAnswer && styles.incorrect,
        ]}
      >
        Question {number}
        {correctAnswer ? ' · Correct' : null}
        {incorrectAnswer ? ' · Incorrect' : null}
      </Text>
      <Text accessibilityRole="header" style={styles.question}>
        {feedback?.enunciado || question?.enunciado || 'Question unavailable'}
      </Text>
      <Text style={styles.body}>
        <Text style={styles.label}>Your answer: </Text>
        {selected}
      </Text>
      <Text style={styles.body}>
        <Text style={styles.label}>Correct answer: </Text>
        {correct}
      </Text>
      <Text style={styles.body}>
        <Text style={styles.label}>Explanation: </Text>
        {feedback?.solucion || 'Unavailable'}
      </Text>
    </SpaceCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  status: { fontFamily: fonts.bodyBold, fontSize: typography.label, color: colors.textMuted },
  correct: { color: colors.success },
  incorrect: { color: colors.error },
  question: { fontFamily: fonts.heading, fontSize: typography.subtitle, color: colors.onSurface },
  body: { fontFamily: fonts.body, fontSize: typography.body, color: colors.onSurface },
  label: { fontFamily: fonts.bodyBold },
});
