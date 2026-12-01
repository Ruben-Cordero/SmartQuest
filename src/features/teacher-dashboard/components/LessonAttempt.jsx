// Dueño: Rubén (T28). Resultado de un estudiante en una lección:
// GET /docente/estudiantes/:estudianteId/lecciones/:leccionId (teacherApi.js de Marvin).
// Muestra la nota vigente, aciertos y errores, y cada pregunta; o "No attempts yet",
// o que la lección no tiene cuestionario.
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, layout, radius, spacing, typography } from '../../../config/theme';
import ErrorState from '../../../shared/components/ErrorState';
import LoadingState from '../../../shared/components/LoadingState';
import { MessageBubble } from '../../../shared/components/space';
import { ASYNC_STATUS, useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { getDetalleLeccionEstudiante } from '../services/teacherApi';
import { ATTEMPT_KIND, formatDate, prepareLessonAttempt } from '../services/teacherDashboard';
import AnswerRow from './AnswerRow';

const HTTP_FORBIDDEN = 403;

function Summary({ attempt }) {
  const fecha = formatDate(attempt.date);
  return (
    <View style={styles.summary}>
      <View style={styles.gradeRow}>
        <Text style={styles.grade}>Current grade {attempt.grade ?? '—'}</Text>
        <View style={[styles.pill, attempt.passed ? styles.pillPassed : styles.pillFailed]}>
          <Text
            style={[styles.pillText, { color: attempt.passed ? colors.energy : colors.danger }]}
          >
            {attempt.passed ? 'Passed' : 'Not passed'}
          </Text>
        </View>
      </View>
      <Text style={styles.counts}>
        {attempt.correct} correct · {attempt.wrong} wrong
      </Text>
      {fecha ? <Text style={styles.muted}>Last attempt: {fecha}</Text> : null}
    </View>
  );
}

/** Vista del intento a partir del detalle ya cargado (respuesta cruda de la API). */
export function LessonAttemptView({ detail }) {
  const intento = prepareLessonAttempt(detail);

  if (intento.kind === ATTEMPT_KIND.NO_QUIZ) {
    const fecha = formatDate(intento.completedAt);
    return (
      <Text style={styles.muted}>
        This lesson has no quiz.{' '}
        {intento.studied ? `Studied${fecha ? ` on ${fecha}` : ''}.` : 'Not studied yet.'}
      </Text>
    );
  }
  if (intento.kind === ATTEMPT_KIND.NO_ATTEMPTS) {
    return <MessageBubble>No attempts yet</MessageBubble>;
  }

  return (
    <View style={styles.attempt}>
      <Summary attempt={intento} />
      {intento.answers.map((answer) => (
        <AnswerRow key={answer.id} answer={answer} />
      ))}
    </View>
  );
}

/** Pide el detalle a la API y lo muestra (cuando no se tiene precargado). */
export default function LessonAttempt({ estudianteId, leccionId }) {
  const cargar = useCallback(
    () => getDetalleLeccionEstudiante(estudianteId, leccionId),
    [estudianteId, leccionId],
  );
  const { data, status, error, errorStatus, retry } = useAsyncResource(cargar);

  if (status === ASYNC_STATUS.LOADING) {
    return <LoadingState message="Loading attempt..." style={styles.loading} />;
  }
  if (status === ASYNC_STATUS.ERROR) {
    return errorStatus === HTTP_FORBIDDEN ? (
      <ErrorState message="You are not assigned to this course" />
    ) : (
      <ErrorState message={error} onRetry={retry} />
    );
  }
  return <LessonAttemptView detail={data} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 0,
    padding: spacing.md,
  },
  attempt: {
    gap: spacing.sm,
  },
  summary: {
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  gradeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  grade: {
    fontFamily: fonts.heading,
    fontSize: typography.label,
    color: colors.text,
  },
  pill: {
    borderWidth: layout.borderWidth,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.ms,
    paddingVertical: 2,
  },
  pillPassed: {
    borderColor: colors.energy,
  },
  pillFailed: {
    borderColor: colors.danger,
  },
  pillText: {
    fontFamily: fonts.bodyBold,
    fontSize: typography.body,
  },
  counts: {
    fontFamily: fonts.bodyMedium,
    fontSize: typography.body,
    color: colors.text,
  },
  muted: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    lineHeight: typography.body * 1.4,
    color: colors.textMuted,
  },
});
