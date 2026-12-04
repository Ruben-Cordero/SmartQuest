// Dueño: Rubén (T27). Fila de un estudiante: nombre, usuario, avance y promedio.
// El avance es "Overall progress": la API cuenta todas las materias, no solo Inglés.
import Ionicons from '@expo/vector-icons/Ionicons';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import { ProgressBar, SpaceCard } from '../../../shared/components/space';

// memo: en cursos grandes, la fila no se vuelve a dibujar si su estudiante no cambió.
function StudentRow({ student, onPress }) {
  const { name, username, progress, unitsDone, unitsTotal, average } = student;
  const promedio = average ? `Avg. grade ${average}` : 'No grades yet';

  return (
    <SpaceCard
      onPress={() => onPress?.(student)}
      accessibilityLabel={`${name}, ${unitsDone} of ${unitsTotal} units, ${promedio}`}
      accessibilityHint="Shows the student's lessons"
    >
      <View style={styles.header}>
        <View style={styles.names}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          {username ? <Text style={styles.username}>@{username}</Text> : null}
        </View>
        <Ionicons name="chevron-forward" size={typography.title} color={colors.textMuted} />
      </View>

      <Text style={styles.label}>Overall progress</Text>
      <ProgressBar
        value={progress}
        max={100}
        style={styles.bar}
        accessibilityLabel={`Overall progress ${Math.round(progress)} percent`}
      />
      <View style={styles.footer}>
        <Text style={styles.meta}>
          {unitsDone} / {unitsTotal} units
        </Text>
        <Text style={[styles.meta, average && styles.average]}>{promedio}</Text>
      </View>
    </SpaceCard>
  );
}

export default memo(StudentRow);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  names: {
    flex: 1,
    marginRight: spacing.sm,
  },
  name: {
    fontFamily: fonts.bodyBold,
    fontSize: typography.label,
    color: colors.text,
  },
  username: {
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.textMuted,
  },
  label: {
    marginTop: spacing.ms,
    fontFamily: fonts.bodyMedium,
    fontSize: typography.body,
    color: colors.textMuted,
  },
  bar: {
    marginTop: spacing.xs,
  },
  footer: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.textMuted,
  },
  average: {
    fontFamily: fonts.bodyBold,
    color: colors.primary,
  },
});
