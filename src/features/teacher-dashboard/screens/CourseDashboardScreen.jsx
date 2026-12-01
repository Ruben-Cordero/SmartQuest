// Dueño: Rubén (T27, T29 + dashboard). Dashboard de un curso:
// indicadores, lecciones completadas por estudiante (barras), a qué hora completan
// las actividades, quién hizo qué (cuadrícula), avance por lección, promedio de
// cuestionarios y, al final, la lista de estudiantes (tabla). Al tocar un estudiante
// se abre su detalle. Estados: esqueleto, error con Retry, 403 sin Retry, vacío y
// deslizar para recargar.
import { useCallback, useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import {
  BarList,
  ChartCard,
  CompletionGrid,
  HourColumnChart,
  KpiGrid,
} from '../../../shared/components/charts';
import ErrorState from '../../../shared/components/ErrorState';
import { MessageBubble, SpaceBackground } from '../../../shared/components/space';
import { ASYNC_STATUS } from '../../../shared/hooks/useAsyncResource';
import { screenContent } from '../../../shared/styles/layout';
import StudentListSkeleton from '../components/StudentListSkeleton';
import StudentRow from '../components/StudentRow';
import { useCourseDashboard } from '../hooks/useCourseDashboard';
import { TEACHER_ROUTES } from '../navigation/routes';
import { average } from '../services/courseStats';
import { formatGrade } from '../services/teacherDashboard';

const HTTP_FORBIDDEN = 403;
const MAX_GRADE = 7;
const HOURS_NOTE =
  'Hour of the day each lesson or quiz was completed, in your local time. The app does not track how long students practice.';

function percent(value) {
  return `${Math.round(value * 100)}%`;
}

function kpisDelCurso({ kpis }, students) {
  const avance = average(students.map((s) => s.progress));
  return [
    {
      label: 'Students',
      value: String(kpis.students),
      caption: `${kpis.activeStudents} active in English`,
    },
    {
      label: 'Activities done',
      value: `${kpis.activitiesDone} / ${kpis.activitiesTotal}`,
      caption: `${percent(kpis.completion)} of English lessons`,
    },
    {
      label: 'Avg. quiz grade',
      value: formatGrade(kpis.averageGrade) ?? '—',
      caption: kpis.quizzesTaken
        ? `${kpis.quizzesTaken} ${kpis.quizzesTaken === 1 ? 'quiz' : 'quizzes'} graded`
        : 'No quizzes yet',
    },
    {
      label: 'Overall progress',
      value: avance == null ? '—' : `${Math.round(avance)}%`,
      caption: 'Average, all subjects',
    },
  ];
}

function Dashboard({ data, onOpenStudent }) {
  const { students, lessons, stats } = data;

  const columnas = useMemo(
    () => lessons.map((l, i) => ({ id: l.id, short: `L${i + 1}`, title: l.title })),
    [lessons],
  );
  const ranking = stats.ranking.map((r) => ({
    id: r.id,
    label: r.name,
    value: r.done,
    valueLabel: `${r.done} / ${r.total}`,
  }));
  const porLeccion = stats.perLesson.map((l, i) => ({
    id: l.id,
    label: `L${i + 1} · ${l.title}`,
    value: l.done,
    valueLabel: `${l.done} / ${l.total}`,
  }));
  const notas = stats.rows
    .filter((r) => r.averageGrade != null)
    .sort((a, b) => b.averageGrade - a.averageGrade)
    .map((r) => ({
      id: r.id,
      label: r.name,
      value: r.averageGrade,
      valueLabel: `${formatGrade(r.averageGrade)} / ${MAX_GRADE}`,
    }));

  if (students.length === 0) {
    return <MessageBubble>No students in this course yet</MessageBubble>;
  }

  return (
    <>
      <KpiGrid items={kpisDelCurso(stats, students)} />

      <ChartCard
        title="Lessons completed per student"
        subtitle={`English lessons done out of ${lessons.length}. Tap a name to see the details.`}
      >
        <BarList data={ranking} max={lessons.length} onPressItem={onOpenStudent} />
      </ChartCard>

      <ChartCard
        title="When activities are completed"
        subtitle="All students, by hour of the day."
        footnote={HOURS_NOTE}
      >
        <HourColumnChart hours={stats.hours} />
      </ChartCard>

      <ChartCard title="Activity checklist" subtitle="Who completed each English lesson.">
        <CompletionGrid rows={stats.rows} columns={columnas} onPressRow={onOpenStudent} />
      </ChartCard>

      <ChartCard title="Progress by lesson" subtitle="Students who completed each lesson.">
        <BarList data={porLeccion} max={students.length} showTrack />
      </ChartCard>

      <ChartCard
        title="English quiz average"
        subtitle={`Current grade of each student's English quizzes (1 to ${MAX_GRADE}).`}
      >
        <BarList
          data={notas}
          max={MAX_GRADE}
          showTrack
          onPressItem={onOpenStudent}
          emptyText="No quiz grades yet."
        />
      </ChartCard>

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Students
      </Text>
      <Text style={styles.note}>Overall progress includes every subject, not only English.</Text>
      {students.map((s) => (
        <StudentRow key={s.id} student={s} onPress={() => onOpenStudent(s)} />
      ))}
    </>
  );
}

export default function CourseDashboardScreen({ route, navigation }) {
  const cursoId = route?.params?.cursoId;
  const { data, status, error, errorStatus, refreshing, retry, refresh } =
    useCourseDashboard(cursoId);

  // Acepta filas de cualquier gráfica: todas traen id y name o label.
  const abrirEstudiante = useCallback(
    (item) =>
      navigation.navigate(TEACHER_ROUTES.STUDENT_DETAIL, {
        estudianteId: item.id,
        nombreCompleto: item.name ?? item.label,
      }),
    [navigation],
  );

  function renderContent() {
    if (status === ASYNC_STATUS.LOADING) {
      return <StudentListSkeleton label="Loading the course dashboard" />;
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
        <Dashboard data={data} onOpenStudent={abrirEstudiante} />
        {data.incomplete ? (
          <Text style={styles.note}>
            Some activity could not be loaded. Pull down to try again.
          </Text>
        ) : null}
      </>
    );
  }

  return (
    <SpaceBackground seed="course-dashboard">
      <ScrollView
        contentContainerStyle={[screenContent, styles.content]}
        refreshControl={
          status === ASYNC_STATUS.SUCCESS ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          ) : undefined
        }
      >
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
  note: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    lineHeight: typography.body * 1.4,
    color: colors.textMuted,
  },
});
