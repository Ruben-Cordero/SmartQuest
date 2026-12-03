import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, typography } from '../../../config/theme';

/** Indicador: etiqueta, valor grande y una línea de contexto. */
export function StatTile({ label, value, caption }) {
  return (
    <View
      style={styles.tile}
      accessible
      accessibilityLabel={`${label}: ${value}${caption ? `. ${caption}` : ''}`}
    >
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
    </View>
  );
}

/** Fila de indicadores: dos por fila en un teléfono; bajan de línea si no caben. */
export default function KpiGrid({ items, style }) {
  return (
    <View style={[styles.grid, style]}>
      {items.map((item) => (
        <StatTile key={item.label} {...item} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    flexGrow: 1,
    flexBasis: '45%',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: typography.body,
    color: colors.textMuted,
  },
  value: {
    marginTop: spacing.xs,
    fontFamily: fonts.display,
    fontSize: typography.display,
    lineHeight: typography.display * 1.15,
    color: colors.text,
  },
  caption: {
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: typography.small,
    lineHeight: typography.small * 1.4,
    color: colors.textMuted,
  },
});
