// Dueño: Liam (T36). Una lección dentro del repaso final: número y título del
// planeta, teoría (LessonSectionCard de Estrella) y ejemplos (LessonExample, T12).
// Solo lectura: no tiene botones que cambien el progreso.
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../../config/theme';
import LessonSectionCard from '../lesson/LessonSectionCard';
import LessonExample from '../LessonExample';

function ReviewLessonCard({ leccion }) {
  return (
    <View style={styles.container} testID={`review-lesson-${leccion.id}`}>
      <Text style={styles.planeta}>Planet {leccion.numero}</Text>
      <Text style={styles.titulo} accessibilityRole="header">
        {leccion.titulo}
      </Text>
      <LessonSectionCard
        icon="book"
        title="Theory"
        text={leccion.definicion?.trim()}
        emptyText="No theory available for this lesson."
      />
      <LessonExample ejemplo={leccion.ejemplo} titulo="Examples" />
    </View>
  );
}

// memo: la tarjeta no se vuelve a dibujar si su dato no cambió (por ejemplo,
// mientras se escribe en el buscador o se actualiza la pantalla).
export default memo(ReviewLessonCard);

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  planeta: {
    fontFamily: fonts.heading,
    fontSize: typography.small,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  titulo: {
    fontFamily: fonts.display,
    fontSize: typography.subtitle,
    lineHeight: typography.subtitle * 1.25,
    color: colors.text,
  },
});
