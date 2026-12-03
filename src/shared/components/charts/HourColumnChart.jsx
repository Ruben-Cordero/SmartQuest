import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';

const HOURS = 24;
const PLOT_HEIGHT = 120;
const COLUMN_GAP = 2; // separación entre columnas (color de la superficie)
const MAX_COLUMN_WIDTH = 24;
const END_RADIUS = 4;
const AXIS_TICKS = [0, 6, 12, 18];

function hourLabel(hour) {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12} ${hour < 12 ? 'AM' : 'PM'}`;
}

function activities(n) {
  return `${n} ${n === 1 ? 'activity' : 'activities'}`;
}

/**
 * Columnas por hora del día (0–23): cuántas actividades se completaron en cada hora.
 * Una sola serie y un color. Al tocar una columna se muestra su valor arriba; sin
 * selección, la línea resume la hora pico (el valor nunca depende solo del toque).
 *
 * @param {number[]} hours 24 conteos (índice = hora local)
 */
export default function HourColumnChart({ hours, color = colors.chart.bar, emptyText }) {
  const [ancho, setAncho] = useState(0);
  const [seleccion, setSeleccion] = useState(null);

  const maximo = Math.max(...hours, 0);
  const total = hours.reduce((a, b) => a + b, 0);

  if (total === 0) {
    return <Text style={styles.empty}>{emptyText || 'No activities completed yet.'}</Text>;
  }

  const pico = hours.indexOf(maximo);
  const resumen =
    seleccion == null
      ? `Peak: ${hourLabel(pico)} · ${activities(maximo)}`
      : `${hourLabel(seleccion)} · ${activities(hours[seleccion])}`;

  const anchoColumna = ancho
    ? Math.min(MAX_COLUMN_WIDTH, (ancho - COLUMN_GAP * (HOURS - 1)) / HOURS)
    : 0;
  const paso = anchoColumna + COLUMN_GAP;
  // Centra las columnas si sobra espacio (columnas de ancho máximo).
  const desplazamiento = ancho ? (ancho - (paso * HOURS - COLUMN_GAP)) / 2 : 0;

  return (
    <View>
      <Text style={styles.readout} accessibilityLiveRegion="polite">
        {resumen}
      </Text>

      <View
        style={styles.plot}
        onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
        accessibilityLabel={`Activities by hour of day. ${resumen}.`}
      >
        <View style={styles.baseline} />
        {ancho > 0
          ? hours.map((valor, hora) => {
              const alto = valor > 0 ? Math.max(3, (valor / maximo) * PLOT_HEIGHT) : 0;
              const activa = seleccion === hora;
              return (
                <Pressable
                  key={hora}
                  onPress={() => setSeleccion(activa ? null : hora)}
                  accessibilityRole="button"
                  accessibilityLabel={`${hourLabel(hora)}: ${activities(valor)}`}
                  accessibilityState={{ selected: activa }}
                  // Zona táctil de toda la altura del gráfico, más ancha que la columna.
                  hitSlop={{ left: COLUMN_GAP / 2, right: COLUMN_GAP / 2 }}
                  style={[styles.hit, { left: desplazamiento + hora * paso, width: anchoColumna }]}
                >
                  {alto > 0 ? (
                    <View
                      style={[
                        styles.column,
                        {
                          height: alto,
                          backgroundColor: color,
                          opacity: seleccion == null || activa ? 1 : 0.45,
                        },
                      ]}
                    />
                  ) : null}
                </Pressable>
              );
            })
          : null}
      </View>

      <View style={styles.axis}>
        {AXIS_TICKS.map((hora) => (
          <Text
            key={hora}
            style={[styles.tick, { left: desplazamiento + hora * paso }]}
            importantForAccessibility="no"
          >
            {hourLabel(hora)}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  readout: {
    marginBottom: spacing.sm,
    fontFamily: fonts.bodyBold,
    fontSize: typography.body,
    color: colors.text,
  },
  plot: {
    height: PLOT_HEIGHT,
    width: '100%',
  },
  baseline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 1,
    backgroundColor: colors.chart.grid,
  },
  hit: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  column: {
    width: '100%',
    borderTopLeftRadius: END_RADIUS,
    borderTopRightRadius: END_RADIUS,
  },
  axis: {
    height: typography.body * 1.6,
    marginTop: spacing.xs,
  },
  tick: {
    position: 'absolute',
    fontFamily: fonts.body,
    fontSize: typography.small,
    color: colors.textMuted,
  },
  empty: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    color: colors.textMuted,
  },
});
