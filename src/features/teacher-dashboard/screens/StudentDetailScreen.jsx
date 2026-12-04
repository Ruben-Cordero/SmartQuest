// Dueño: Rubén (T28, T29 + dashboard). Detalle de un estudiante:
// - indicadores: lecciones hechas, promedio de cuestionarios, cuestionarios y última actividad;
// - a qué hora completa sus actividades (columnas por hora);
// - sus lecciones de Inglés por unidad, con ✓ o pendiente; al tocar una, su intento
//   (nota vigente, aciertos y errores, y cada respuesta).
// Todo sale de una sola carga (useStudentActivity): no se vuelve a pedir al abrir una lección.
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, layout, spacing, typography } from '../../../config/theme';
import { ChartCard, HourColumnChart, KpiGrid } from '../../../shared/components/charts';
import ErrorState from '../../../shared/components/ErrorState';
import UpdatedAgo from '../../../shared/components/UpdatedAgo';
import {
  MessageBubble,
  ScreenTitle,
  SpaceBackground,
  SpaceCard,
} from '../../../shared/components/space';
import { ASYNC_STATUS } from '../../../shared/hooks/useAsyncResource';
import { screenContent } from '../../../shared/styles/layout';
import LessonAttempt, { LessonAttemptView } from '../components/LessonAttempt';
import StudentListSkeleton from '../components/StudentListSkeleton';
import { useStudentActivity } from '../hooks/useStudentActivity';
import { formatDate, formatGrade } from '../services/teacherDashboard';

const HTTP_FORBIDDEN = 403;

function kpisDelEstudiante(stats) {
  return [
    {
      label: 'Lessons done',
      value: `${stats.done} / ${stats.total}`,
      caption: 'English lessons',
    },
    {
      label: 'Avg. quiz grade',
      value: formatGrade(stats.averageGrade) ?? '—',
      caption: stats.quizzesTaken ? `${stats.quizzesTaken} graded` : 'No quizzes yet',
    },
    {
      label: 'Last activity',
      value: formatDate(stats.lastActivity) ?? '—',
      caption: stats.lastActivity ? 'Lesson or quiz completed' : 'No activity yet',
    },
  ];
}

// Solo la fila del título abre o cierra: los toques dentro del intento no la cierran.
function LessonItem({ lesson, done, expanded, onToggle, detail, estudianteId }) {
  return (
    <SpaceCard style={styles.lesson}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={`Lesson ${lesson.title}, ${done ? 'done' : 'pending'}`}
        accessibilityHint={expanded ? 'Hides the attempt' : "Shows the student's attempt"}
        accessibilityState={{ expanded }}
        style={({ pressed }) => [styles.lessonHeader, pressed && styles.pressed]}
      >
        <Ionicons
          name={done ? 'checkmark-circle' : 'ellipse-outline'}
          size={typography.title}
          color={done ? colors.chart.done : colors.textMuted}
        />
        <View style={styles.lessonText}>
          <Text style={styles.lessonTitle}>{lesson.title}</Text>
          <Text style={styles.lessonState}>{done ? 'Done' : 'Pending'}</Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={typography.title}
          color={colors.textMuted}
        />
      </Pressable>
      {expanded ? (
        <View style={styles.attempt}>
          {detail ? (
            <LessonAttemptView detail={detail} />
          ) : (
            // Si esta lección no se pudo precargar, se pide al abrirla.
            <LessonAttempt estudianteId={estudianteId} leccionId={lesson.id} />
          )}
        </View>
      ) : null}
    </SpaceCard>
  );
}

function Activity({ data, estudianteId }) {
  const [abierta, setAbierta] = useState(null);
  const { units, details, stats } = data;

  if (units.length === 0) {
    return <MessageBubble>There are no English lessons yet.</MessageBubble>;
  }

  // stats.states sigue el orden de las lecciones de todas las unidades juntas.
  const hecha = new Map(
    units.flatMap((u) => u.lessons).map((l, i) => [l.id, stats.states[i] === 'done']),
  );

  return (
    <>
      <KpiGrid items={kpisDelEstudiante(stats)} />

      <ChartCard
        title="When this student completes activities"
        subtitle="By hour of the day, in your local time."
        footnote="Hour each lesson or quiz was completed. The app does not track how long the student practices."
      >
        <HourColumnChart hours={stats.hours} />
      </ChartCard>

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Lessons
      </Text>
      {units.map((unidad) => (
        <View key={unidad.id} style={styles.unit}>
          <Text style={styles.unitTitle} accessibilityRole="header">
            {unidad.title}
          </Text>
          {unidad.lessons.map((leccion) => (
            <LessonItem
              key={leccion.id}
              lesson={leccion}
              done={hecha.get(leccion.id)}
              detail={details[leccion.id]}
              estudianteId={estudianteId}
              expanded={abierta === leccion.id}
              onToggle={() => setAbierta((a) => (a === leccion.id ? null : leccion.id))}
            />
          ))}
        </View>
      ))}
      {data.incomplete ? (
        <Text style={styles.note}>Some lessons could not be loaded. Open them to try again.</Text>
      ) : null}
    </>
  );
}

export default function StudentDetailScreen({ route }) {
  const { estudianteId, nombreCompleto } = route?.params ?? {};
  const { data, status, error, errorStatus, retry, updatedAt, refreshing } =
    useStudentActivity(estudianteId);

  function renderContent() {
    if (status === ASYNC_STATUS.LOADING) {
      return <StudentListSkeleton rows={3} label="Loading the student's activity" />;
    }
    if (status === ASYNC_STATUS.ERROR) {
      return errorStatus === HTTP_FORBIDDEN ? (
        <ErrorState message="You are not assigned to this course" />
      ) : (
        <ErrorState message={error} onRetry={retry} />
      );
    }
    return (
      <>
        <UpdatedAgo updatedAt={updatedAt} updating={refreshing} />
        <Activity data={data} estudianteId={estudianteId} />
      </>
    );
  }

  return (
    <SpaceBackground seed="student-detail">
      <ScrollView contentContainerStyle={[screenContent, styles.content]}>
        <ScreenTitle
          title={nombreCompleto || 'Student'}
          subtitle="English activity. Tap a lesson to see the answers."
        />
        {renderContent()}
      </ScrollView>
    </SpaceBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  sectionTitle: {
    marginTop: spacing.sm,
    fontFamily: fonts.heading,
    fontSize: typography.subtitle,
    color: colors.text,
  },
  unit: {
    gap: spacing.sm,
  },
  unitTitle: {
    fontFamily: fonts.heading,
    fontSize: typography.label,
    color: colors.primary,
  },
  lesson: {
    gap: spacing.ms,
  },
  lessonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: layout.minTouchSize,
  },
  pressed: {
    opacity: 0.7,
  },
  lessonText: {
    flex: 1,
  },
  lessonTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: typography.body,
    color: colors.text,
  },
  lessonState: {
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.textMuted,
  },
  attempt: {
    marginTop: spacing.xs,
  },
  note: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    lineHeight: typography.body * 1.4,
    color: colors.textMuted,
  },
});
