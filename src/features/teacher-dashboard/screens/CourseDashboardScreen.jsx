// Dueño: Rubén (T27, T29 + dashboard). Dashboard de un curso:
// indicadores, lecciones completadas por estudiante (barras), a qué hora completan
// las actividades, quién hizo qué (cuadrícula), avance por lección, promedio de
// cuestionarios y, al final, la lista de estudiantes (tabla). Al tocar un estudiante
// se abre su detalle.
// Carga por etapas (useCourseDashboard): la lista y los indicadores básicos aparecen
// primero; las gráficas cuando llega la actividad (con barra de avance), o al instante
// si hay una copia guardada. Estados: esqueleto, error con Retry, 403 sin Retry, vacío
// y deslizar para recargar.
import { memo, useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import {
  BarList,
  ChartCard,
  CompletionGrid,
  HourColumnChart,
  KpiGrid,
} from '../../../shared/components/charts';
import ErrorState from '../../../shared/components/ErrorState';
import { MessageBubble, ProgressBar, SpaceBackground } from '../../../shared/components/space';
import UpdatedAgo from '../../../shared/components/UpdatedAgo';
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
const PENDIENTE = '…';

function percent(value) {
  return `${Math.round(value * 100)}%`;
}

// Indicadores: los de la lista están desde el principio; los de actividad, cuando llega.
function kpisDelCurso(students, stats) {
  const avance = average(students.map((s) => s.progress));
  const k = stats?.kpis;
  return [
    {
      label: 'Students',
      value: String(students.length),
      caption: k ? `${k.activeStudents} active in English` : 'Loading activity…',
    },
    {
      label: 'Activities done',
      value: k ? `${k.activitiesDone} / ${k.activitiesTotal}` : PENDIENTE,
      caption: k ? `${percent(k.completion)} of English lessons` : 'Loading activity…',
    },
    {
      label: 'Avg. quiz grade',
      value: k ? (formatGrade(k.averageGrade) ?? '—') : PENDIENTE,
      caption: !k
        ? 'Loading activity…'
        : k.quizzesTaken
          ? `${k.quizzesTaken} ${k.quizzesTaken === 1 ? 'quiz' : 'quizzes'} graded`
          : 'No quizzes yet',
    },
    {
      label: 'Overall progress',
      value: avance == null ? '—' : `${Math.round(avance)}%`,
      caption: 'Average, all subjects',
    },
  ];
}

function ActivityLoading({ loaded, total }) {
  return (
    <ChartCard
      title="Loading activity"
      subtitle={`Reading each student's English lessons: ${loaded} / ${total}.`}
      footnote="The charts will appear in a moment. The list of students is ready below."
    >
      <ProgressBar
        value={loaded}
        max={total || 1}
        color={colors.chart.bar}
        accessibilityLabel={`Loading activity, ${loaded} of ${total}`}
      />
    </ChartCard>
  );
}

// memo: las gráficas solo se recalculan cuando cambian sus datos (no al girar la recarga).
const ActivityCharts = memo(function ActivityCharts({ students, lessons, stats, onOpenStudent }) {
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

  return (
    <>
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
    </>
  );
});

// Todo lo que va antes de la lista de estudiantes: indicadores, gráficas y títulos.
function DashboardHeader({ data, stats, activity, onOpenStudent }) {
  const { students, lessons } = data;
  return (
    <View style={styles.header}>
      <UpdatedAgo updatedAt={activity.updatedAt} updating={activity.loading && activity.ready} />
      <KpiGrid items={kpisDelCurso(students, activity.ready ? stats : null)} />

      {activity.ready && stats ? (
        <ActivityCharts
          students={students}
          lessons={lessons}
          stats={stats}
          onOpenStudent={onOpenStudent}
        />
      ) : (
        <ActivityLoading loaded={activity.loaded} total={activity.total} />
      )}

      {activity.failed > 0 ? (
        <Text style={styles.note}>Some activity could not be loaded. Pull down to try again.</Text>
      ) : null}

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Students
      </Text>
      <Text style={styles.note}>Overall progress includes every subject, not only English.</Text>
    </View>
  );
}

function claveEstudiante(student) {
  return String(student.id);
}

function Separador() {
  return <View style={styles.separator} />;
}

export default function CourseDashboardScreen({ route, navigation }) {
  const cursoId = route?.params?.cursoId;
  const { data, stats, activity, status, error, errorStatus, refreshing, retry, refresh } =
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

  const renderEstudiante = useCallback(
    ({ item }) => <StudentRow student={item} onPress={abrirEstudiante} />,
    [abrirEstudiante],
  );

  const conLista = status === ASYNC_STATUS.SUCCESS && data?.students?.length > 0;

  // Carga, error o curso vacío: contenido corto, basta un ScrollView.
  function renderEstado() {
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
    return <MessageBubble>No students in this course yet</MessageBubble>;
  }

  const recarga =
    status === ASYNC_STATUS.SUCCESS ? (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={refresh}
        tintColor={colors.primary}
        colors={[colors.primary]}
      />
    ) : undefined;

  return (
    <SpaceBackground seed="course-dashboard">
      {conLista ? (
        // FlatList: en cursos grandes solo se dibujan las filas de estudiantes que se ven.
        <FlatList
          data={data.students}
          keyExtractor={claveEstudiante}
          renderItem={renderEstudiante}
          ItemSeparatorComponent={Separador}
          ListHeaderComponent={
            <DashboardHeader
              data={data}
              stats={stats}
              activity={activity}
              onOpenStudent={abrirEstudiante}
            />
          }
          initialNumToRender={6}
          windowSize={7}
          contentContainerStyle={screenContent}
          refreshControl={recarga}
        />
      ) : (
        <ScrollView
          contentContainerStyle={[screenContent, styles.content]}
          refreshControl={recarga}
        >
          {renderEstado()}
        </ScrollView>
      )}
    </SpaceBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  separator: {
    height: spacing.md,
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
