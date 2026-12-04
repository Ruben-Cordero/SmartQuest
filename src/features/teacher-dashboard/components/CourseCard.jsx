// Dueño: Rubén (T26). Tarjeta tocable de un curso del docente.
import Ionicons from '@expo/vector-icons/Ionicons';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import { SpaceCard } from '../../../shared/components/space';

function CourseCard({ name, onPress }) {
  return (
    <SpaceCard
      onPress={onPress}
      accessibilityLabel={`Course ${name}`}
      accessibilityHint="Shows the students in this course"
      style={styles.card}
    >
      <Ionicons name="school" size={typography.title} color={colors.primary} />
      <View style={styles.text}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.hint}>See students</Text>
      </View>
      <Ionicons name="chevron-forward" size={typography.title} color={colors.textMuted} />
    </SpaceCard>
  );
}

export default memo(CourseCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  text: {
    flex: 1,
  },
  name: {
    fontFamily: fonts.heading,
    fontSize: typography.label,
    color: colors.text,
  },
  hint: {
    marginTop: spacing.xs,
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.textMuted,
  },
});
