// Dueño: Rubén (T29). Esqueleto de carga del panel docente: filas grises que pulsan
// (mismo estilo que MapSkeleton). Sin animación con "reducir movimiento".
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, layout, radius, spacing } from '../../../config/theme';
import { useAnimationsActive } from '../../../shared/hooks/useAnimationsActive';

const ROW_HEIGHT = 112;

export default function StudentListSkeleton({ rows = 4, label = 'Loading students' }) {
  // Quieto si el usuario reduce el movimiento o si la animación no se ve.
  const quieto = !useAnimationsActive();
  const opacidad = useSharedValue(0.55);

  useEffect(() => {
    if (quieto) {
      cancelAnimation(opacidad);
      opacidad.set(0.55);
      return undefined;
    }
    opacidad.set(
      withRepeat(withTiming(0.25, { duration: 900, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    return () => cancelAnimation(opacidad);
  }, [quieto, opacidad]);

  const estilo = useAnimatedStyle(() => ({ opacity: opacidad.get() }));

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label}>
      <Animated.View style={[styles.list, estilo]}>
        {Array.from({ length: rows }, (_, i) => (
          <View key={i} style={styles.row} />
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.ms,
  },
  row: {
    height: ROW_HEIGHT,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: layout.borderWidth,
    borderColor: colors.border,
  },
});
