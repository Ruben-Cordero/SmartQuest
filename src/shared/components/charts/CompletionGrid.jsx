import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, layout, radius, spacing, typography } from '../../../config/theme';

const CELL = 32;
const NAME_WIDTH = 128;
const CELL_GAP = 4;

function Cell({ done, label }) {
  return (
    <View
      style={[styles.cell, done ? styles.cellDone : styles.cellPending]}
      accessible
      accessibilityLabel={label}
    >
      {done ? (
        <Ionicons name="checkmark" size={typography.subtitle} color={colors.background} />
      ) : null}
    </View>
  );
}

/**
 * Cuadrícula "quién hizo qué": una fila por persona y una columna por actividad.
 * Hecho = celda verde con ✓; pendiente = celda vacía con borde. El estado nunca
 * depende solo del color (lleva ícono) y hay leyenda. Se desplaza en horizontal si
 * hay muchas columnas.
 *
 * @param {Array<{ id: string, name: string, states: string[] }>} rows states: 'done' | 'pending'
 * @param {Array<{ id: string, short: string, title: string }>} columns
 */
export default function CompletionGrid({ rows, columns, onPressRow }) {
  return (
    <View style={styles.root}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={styles.row}>
            <View style={styles.nameCell} />
            {columns.map((c) => (
              <Text key={c.id} style={styles.header} accessibilityLabel={c.title}>
                {c.short}
              </Text>
            ))}
          </View>

          {rows.map((fila) => {
            const hechas = fila.states.filter((s) => s === 'done').length;
            const nombre = (
              <Text style={styles.name} numberOfLines={1}>
                {fila.name}
              </Text>
            );
            return (
              <View key={fila.id} style={styles.row}>
                {onPressRow ? (
                  <Pressable
                    onPress={() => onPressRow(fila)}
                    accessibilityRole="button"
                    accessibilityLabel={`${fila.name}: ${hechas} of ${columns.length} done`}
                    accessibilityHint="Opens the student's details"
                    style={({ pressed }) => [styles.nameCell, pressed && styles.pressed]}
                  >
                    {nombre}
                  </Pressable>
                ) : (
                  <View style={styles.nameCell}>{nombre}</View>
                )}
                {fila.states.map((estado, i) => (
                  <Cell
                    key={columns[i].id}
                    done={estado === 'done'}
                    label={`${fila.name}, ${columns[i].title}: ${estado === 'done' ? 'done' : 'pending'}`}
                  />
                ))}
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <Cell done label="Done" />
          <Text style={styles.legendText}>Done</Text>
        </View>
        <View style={styles.legendItem}>
          <Cell done={false} label="Pending" />
          <Text style={styles.legendText}>Pending</Text>
        </View>
      </View>

      <View style={styles.key}>
        {columns.map((c) => (
          <Text key={c.id} style={styles.keyText}>
            <Text style={styles.keyShort}>{c.short}</Text> {c.title}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: CELL_GAP,
    marginBottom: CELL_GAP,
  },
  nameCell: {
    width: NAME_WIDTH,
    minHeight: layout.minTouchSize,
    justifyContent: 'center',
    paddingRight: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  name: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.text,
  },
  header: {
    width: CELL,
    textAlign: 'center',
    fontFamily: fonts.bodyBold,
    fontSize: typography.body,
    color: colors.textMuted,
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellDone: {
    backgroundColor: colors.chart.done,
  },
  cellPending: {
    borderWidth: 1.5,
    borderColor: colors.textMuted,
  },
  legend: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  legendText: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.text,
  },
  key: {
    gap: spacing.xs,
  },
  keyText: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.textMuted,
  },
  keyShort: {
    fontFamily: fonts.bodyBold,
    color: colors.text,
  },
});
