// TEMPORAL hasta que Liam suba screens/UnitReviewScreen.jsx (T36).
// Recibe route.params.unidadId, igual que la pantalla real.
import { ScrollView, StyleSheet } from 'react-native';

import { spacing } from '../../../../config/theme';
import { MessageBubble, ScreenTitle, SpaceBackground } from '../../../../shared/components/space';
import { screenContent } from '../../../../shared/styles/layout';

export default function UnitReviewPlaceholder() {
  return (
    <SpaceBackground edges={['left', 'right', 'bottom']} seed="unit-review">
      <ScrollView contentContainerStyle={screenContent}>
        <ScreenTitle title="Final review" />
        <MessageBubble style={styles.bubble}>
          The final review for this galaxy is coming soon.
        </MessageBubble>
      </ScrollView>
    </SpaceBackground>
  );
}

const styles = StyleSheet.create({
  bubble: {
    marginTop: spacing.lg,
  },
});
