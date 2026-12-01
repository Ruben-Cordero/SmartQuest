import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import SpaceCard from '../space/SpaceCard';

/**
 * Tarjeta contenedora de una gráfica: título (qué se mide), subtítulo opcional,
 * la gráfica y una nota al pie opcional (de dónde salen los datos).
 */
export default function ChartCard({ title, subtitle, footnote, children, style }) {
  return (
    <SpaceCard style={[styles.card, style]}>
      <View>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {children}
      {footnote ? <Text style={styles.footnote}>{footnote}</Text> : null}
    </SpaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: typography.label,
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontFamily: fonts.body,
    fontSize: typography.body,
    lineHeight: typography.body * 1.4,
    color: colors.textMuted,
  },
  footnote: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    lineHeight: typography.body * 1.4,
    color: colors.textMuted,
  },
});
