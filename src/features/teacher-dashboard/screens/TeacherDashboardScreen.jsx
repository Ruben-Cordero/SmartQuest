// Dueño: Rubén (T26). Panel docente: selector de curso con los cursos de la sesión
// (usuario.cursos). Con un solo curso entra directo a sus estudiantes.
import { useCallback, useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import LoadingState from '../../../shared/components/LoadingState';
import { MessageBubble, ScreenTitle, SpaceBackground } from '../../../shared/components/space';
import { screenContent } from '../../../shared/styles/layout';
import { useAuth } from '../../auth';
import CourseCard from '../components/CourseCard';
import { TEACHER_ROUTES } from '../navigation/routes';

function paramsDeCurso(curso) {
  return { cursoId: curso.id, cursoNombre: curso.nombre };
}

export default function TeacherDashboardScreen({ navigation }) {
  const { usuario } = useAuth();
  const nombre = usuario?.nombreCompleto || 'teacher';
  const cursos = useMemo(
    () => (Array.isArray(usuario?.cursos) ? usuario.cursos.filter((c) => c?.id != null) : []),
    [usuario],
  );
  const unicoCurso = cursos.length === 1 ? cursos[0] : null;

  // Con un solo curso no hay nada que elegir: se reemplaza esta pantalla por su lista.
  useEffect(() => {
    if (unicoCurso) {
      navigation.replace(TEACHER_ROUTES.STUDENTS, paramsDeCurso(unicoCurso));
    }
  }, [unicoCurso, navigation]);

  const abrirCurso = useCallback(
    (curso) => navigation.navigate(TEACHER_ROUTES.STUDENTS, paramsDeCurso(curso)),
    [navigation],
  );

  if (unicoCurso) {
    return (
      <SpaceBackground seed="dashboard">
        <LoadingState message="Opening your course..." />
      </SpaceBackground>
    );
  }

  return (
    <SpaceBackground seed="dashboard">
      <ScrollView contentContainerStyle={[screenContent, styles.content]}>
        <ScreenTitle
          title={`Hi, ${nombre}!`}
          subtitle="Check how your students are doing in English."
        />

        {cursos.length === 0 ? (
          <MessageBubble style={styles.section}>No courses assigned</MessageBubble>
        ) : (
          <>
            <Text style={[styles.label, styles.section]} accessibilityRole="header">
              Your courses
            </Text>
            {cursos.map((curso) => (
              <CourseCard key={curso.id} name={curso.nombre} onPress={() => abrirCurso(curso)} />
            ))}
          </>
        )}
      </ScrollView>
    </SpaceBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.ms,
  },
  section: {
    marginTop: spacing.md,
  },
  label: {
    fontFamily: fonts.heading,
    fontSize: typography.label,
    color: colors.primary,
  },
});
