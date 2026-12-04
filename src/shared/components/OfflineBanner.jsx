// Dueño: Liam (T39). Aviso flotante "Offline · showing saved content".
// Aparece arriba, debajo de la barra de estado, solo cuando la app muestra datos
// guardados. No bloquea los toques (pointerEvents="none"). Se monta una vez en AppContent.
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, layout, radius, spacing, typography } from '../../config/theme';
import { useOfflineStatus } from '../hooks/useOfflineStatus';

export const OFFLINE_MESSAGE = 'Offline · showing saved content';

export default function OfflineBanner() {
  const sinConexion = useOfflineStatus();
  const insets = useSafeAreaInsets();

  if (!sinConexion) return null;

  return (
    <View
      pointerEvents="none"
      style={[styles.wrapper, { top: insets.top + spacing.xs }]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      testID="offline-banner"
    >
      <View style={styles.pill}>
        <Ionicons name="cloud-offline" size={typography.label} color={colors.onPrimary} />
        <Text style={styles.text}>{OFFLINE_MESSAGE}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
    elevation: 10,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    maxWidth: layout.maxContentWidth,
    paddingHorizontal: spacing.ms,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  text: {
    // textoSobreAcento sobre acento: contraste 11.2:1.
    fontFamily: fonts.heading,
    fontSize: typography.small,
    color: colors.onPrimary,
  },
});
