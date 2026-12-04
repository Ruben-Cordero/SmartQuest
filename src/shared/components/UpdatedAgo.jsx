import { StyleSheet, Text } from 'react-native';

import { colors, fonts, typography } from '../../config/theme';

const MINUTO = 60 * 1000;
const HORA = 60 * MINUTO;

/** "just now", "5 min ago", "2 h ago" o la fecha. */
export function timeAgo(timestamp, now = Date.now()) {
  if (!timestamp) return null;
  const diferencia = Math.max(0, now - timestamp);
  if (diferencia < MINUTO) return 'just now';
  if (diferencia < HORA) return `${Math.floor(diferencia / MINUTO)} min ago`;
  if (diferencia < 24 * HORA) return `${Math.floor(diferencia / HORA)} h ago`;
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Línea discreta que dice de cuándo son los datos que se ven (vienen de la memoria y se
 * actualizan en segundo plano): "Updating…" o "Updated 5 min ago".
 */
export default function UpdatedAgo({ updatedAt, updating, style }) {
  const hace = timeAgo(updatedAt);
  if (!updating && !hace) return null;
  return (
    <Text style={[styles.text, style]} accessibilityLiveRegion="polite">
      {updating ? 'Updating…' : `Updated ${hace}`}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontFamily: fonts.body,
    fontSize: typography.small,
    color: colors.textMuted,
  },
});
