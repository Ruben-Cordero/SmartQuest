import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import { SpaceCard } from '../../../shared/components/space';
import OptionButton from './OptionButton';

function getOptionFeedback(optionId, selectedId, feedback) {
  if (!feedback || feedback.alreadyConfirmed) return undefined;
  if (optionId === feedback.opcionCorrectaId) return 'correct';
  if (optionId === selectedId && !feedback.esCorrecta) return 'incorrect';
}

export default function QuestionCard({ question, selectedId, feedback, pending, onSelect }) {
  return (
    <SpaceCard style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>
        {question.enunciado}
      </Text>
      {question.opciones.map((option) => (
        <OptionButton
          key={option.id}
          text={option.texto}
          selected={option.id === selectedId}
          disabled={pending || Boolean(feedback)}
          feedback={getOptionFeedback(option.id, selectedId, feedback)}
          onPress={() => onSelect(question.id, option.id)}
        />
      ))}
      {feedback ? (
        <View accessible accessibilityLiveRegion="polite" style={styles.card}>
          {feedback.alreadyConfirmed ? (
            <Text style={styles.body}>
              This answer was already confirmed. You can continue to the next step.
            </Text>
          ) : (
            <>
              <Text style={[styles.title, feedback.esCorrecta ? styles.correct : styles.incorrect]}>
                {feedback.esCorrecta ? 'Correct!' : 'Incorrect'}
              </Text>
              {feedback.explicacion ? (
                <Text style={styles.body}>{feedback.explicacion}</Text>
              ) : null}
            </>
          )}
        </View>
      ) : null}
    </SpaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.ms,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: typography.subtitle,
    color: colors.onSurface,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.onSurface,
  },
  correct: {
    color: colors.success,
  },
  incorrect: {
    color: colors.error,
  },
});
