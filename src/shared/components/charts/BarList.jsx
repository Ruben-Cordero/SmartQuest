import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, layout, spacing, typography } from '../../../config/theme';

const BAR_THICKNESS = 12; // barras finas (≤ 24 px)
const BAR_END_RADIUS = 4; // extremo de datos redondeado, base recta

/**
 * Barras horizontales con etiqueta y valor por fila (también sirve como "lista de
 * medidores" con showTrack: cada barra contra su máximo). Una sola serie, un color.
 * El valor va escrito en cada fila, así que nunca depende del color ni de un tooltip.
 *
 * @param {Array<{ id: string, label: string, value: number, valueLabel: string }>} data
 * @param {number} max valor que llena la barra completa
 * @param {(item) => void} [onPressItem] si se pasa, cada fila es tocable (≥ 48 px)
 */
export default function BarList({
  data,
  max,
  color = colors.chart.bar,
  showTrack = false,
  onPressItem,
  emptyText = 'No data yet.',
}) {
  if (!data.length) {
    return <Text style={styles.empty}>{emptyText}</Text>;
  }
  const tope = max > 0 ? max : 1;

  return (
    <View style={styles.list}>
      {data.map((item) => {
        const proporcion = Math.min(Math.max(item.value / tope, 0), 1);
        const contenido = (
          <>
            <View style={styles.labels}>
              <Text style={styles.label} numberOfLines={1}>
                {item.label}
              </Text>
              <Text style={styles.value}>{item.valueLabel}</Text>
            </View>
            <View style={[styles.track, showTrack && styles.trackVisible]}>
              {proporcion > 0 ? (
                <View
                  style={[styles.fill, { width: `${proporcion * 100}%`, backgroundColor: color }]}
                />
              ) : null}
            </View>
          </>
        );
        const etiqueta = `${item.label}: ${item.valueLabel}`;

        return onPressItem ? (
          <Pressable
            key={item.id}
            onPress={() => onPressItem(item)}
            accessibilityRole="button"
            accessibilityLabel={etiqueta}
            accessibilityHint="Opens the details"
            style={({ pressed }) => [styles.row, styles.touchable, pressed && styles.pressed]}
          >
            {contenido}
          </Pressable>
        ) : (
          <View key={item.id} style={styles.row} accessible accessibilityLabel={etiqueta}>
            {contenido}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.ms,
  },
  row: {
    gap: spacing.xs,
  },
  touchable: {
    minHeight: layout.minTouchSize,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  labels: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.text,
  },
  value: {
    fontFamily: fonts.bodyBold,
    fontSize: typography.body,
    color: colors.text,
  },
  track: {
    height: BAR_THICKNESS,
    justifyContent: 'center',
  },
  trackVisible: {
    backgroundColor: colors.chart.track,
    borderRadius: BAR_END_RADIUS,
    overflow: 'hidden',
  },
  fill: {
    height: BAR_THICKNESS,
    borderTopRightRadius: BAR_END_RADIUS,
    borderBottomRightRadius: BAR_END_RADIUS,
  },
  empty: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.textMuted,
  },
});
