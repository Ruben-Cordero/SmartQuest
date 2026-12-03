import { ScrollView, StyleSheet, Text } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import ErrorState from '../../../shared/components/ErrorState';
import {
  ProgressBar,
  SpaceBackground,
  SpaceButton,
  SpaceCard,
} from '../../../shared/components/space';
import { screenContent } from '../../../shared/styles/layout';
import { ENGLISH_ROUTES } from '../../lessons/navigation/routes';
import FeedbackItem from '../components/FeedbackItem';

const EDGES = ['left', 'right', 'bottom'];

function getFeedbackRows(preguntas, retroalimentacion) {
  const rows = new Map(preguntas.map((question) => [String(question.id), { question }]));
  for (const feedback of retroalimentacion) {
    const id = String(feedback.preguntaId);
    rows.set(id, { ...rows.get(id), feedback });
  }
  return Array.from(rows, ([id, row]) => ({ id, ...row }));
}

export default function QuizResultScreen({ navigation, route }) {
  const { resultado, preguntas = [], cuestionarioId, leccionId } = route.params ?? {};
  const {
    aprobado,
    aciertos,
    totalPreguntas,
    calificacion,
    retroalimentacion = [],
  } = resultado ?? {};
  const hasScore = Number.isFinite(aciertos) && totalPreguntas > 0;
  const rows = getFeedbackRows(preguntas, retroalimentacion);

  return (
    <SpaceBackground edges={EDGES} seed="quiz-results">
      <ScrollView contentContainerStyle={[screenContent, styles.content]}>
        {resultado ? (
          <SpaceCard style={styles.content}>
            <Text
              accessibilityRole="header"
              style={[
                styles.title,
                aprobado === true && styles.passed,
                aprobado === false && styles.failed,
              ]}
            >
              {aprobado === true
                ? 'Quiz Passed'
                : aprobado === false
                  ? 'Quiz Failed'
                  : 'Quiz Results'}
            </Text>
            {hasScore ? (
              <>
                <Text style={styles.body}>
                  {aciertos} of {totalPreguntas} correct ·{' '}
                  {Math.round((aciertos / totalPreguntas) * 100)}%
                </Text>
                <ProgressBar
                  value={aciertos}
                  max={totalPreguntas}
                  accessibilityLabel="Correct answers"
                />
              </>
            ) : null}
            <Text style={styles.body}>Official grade: {calificacion ?? 'Unavailable'}</Text>
          </SpaceCard>
        ) : (
          <ErrorState message="Quiz results are unavailable." />
        )}
        {rows.length > 0 ? (
          <Text accessibilityRole="header" style={styles.heading}>
            Answer Review
          </Text>
        ) : null}
        {rows.map(({ id, question, feedback }, index) => (
          <FeedbackItem key={id} number={index + 1} question={question} feedback={feedback} />
        ))}
        {cuestionarioId && leccionId ? (
          <SpaceButton
            title="Try Again"
            onPress={() => navigation.replace(ENGLISH_ROUTES.QUIZ, { cuestionarioId, leccionId })}
          />
        ) : null}
        <SpaceButton
          title="Back to Galaxy"
          variant="secondary"
          onPress={() => navigation.popTo(ENGLISH_ROUTES.TOPICS)}
        />
      </ScrollView>
    </SpaceBackground>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  title: { fontFamily: fonts.display, fontSize: typography.display, color: colors.onSurface },
  heading: { fontFamily: fonts.heading, fontSize: typography.title, color: colors.onSurface },
  body: { fontFamily: fonts.body, fontSize: typography.body, color: colors.onSurface },
  passed: { color: colors.success },
  failed: { color: colors.error },
});
