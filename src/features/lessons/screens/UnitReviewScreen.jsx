// Dueño: Liam (T36). Repaso final de una galaxia (se abre desde el agujero negro).
// Muestra la teoría y los ejemplos de cada lección y las palabras clave del glosario
// que aparecen en la unidad. Es de solo lectura.
// - route.params.unidadId: lo envía GalaxyMapScreen (Rubén) al tocar el agujero negro.
// - BlackHole solo se puede tocar cuando todas las lecciones están ESTUDIADO.
// La carga vive en hooks/useUnitReview.js y la búsqueda de palabras en services/review.js.
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import ErrorState from '../../../shared/components/ErrorState';
import LoadingState from '../../../shared/components/LoadingState';
import { ScreenTitle, SpaceBackground, SpaceButton } from '../../../shared/components/space';
import { ASYNC_STATUS } from '../../../shared/hooks/useAsyncResource';
import { screenContent } from '../../../shared/styles/layout';
import TermCard from '../components/glossary/TermCard';
import { detenerPronunciacion } from '../components/PronunciationButton';
import ReviewLessonCard from '../components/review/ReviewLessonCard';
import { useUnitReview } from '../hooks/useUnitReview';
import { ENGLISH_ROUTES } from '../navigation/routes';
import { getPracticeBank } from '../services/practiceBank';

// La barra de pestañas sigue visible: no se reserva la zona segura inferior.
const EDGES = ['left', 'right'];

export default function UnitReviewScreen({ route, navigation }) {
  const unidadId = route?.params?.unidadId;
  const { repaso, status, error, retry } = useUnitReview(unidadId);
  const [mostrarTeoria, setMostrarTeoria] = useState(false);
  const banco = getPracticeBank(unidadId);

  // Al salir del repaso se detiene la pronunciación que esté sonando.
  useFocusEffect(useCallback(() => () => detenerPronunciacion(), []));

  function alternarTeoria() {
    if (mostrarTeoria) detenerPronunciacion();
    setMostrarTeoria(!mostrarTeoria);
  }

  function renderTeoria() {
    if (status === ASYNC_STATUS.LOADING) {
      return <LoadingState message="Preparing your review..." />;
    }
    if (status === ASYNC_STATUS.ERROR) {
      return <ErrorState message={error} onRetry={retry} style={styles.estado} />;
    }

    const palabrasClave = repaso?.palabrasClave ?? [];
    return (
      <>
        {(repaso?.lecciones ?? []).map((leccion) => (
          <ReviewLessonCard key={leccion.id} leccion={leccion} />
        ))}
        {palabrasClave.length > 0 ? (
          <View style={styles.seccion}>
            <Text style={styles.seccionTitulo} accessibilityRole="header">
              Key words
            </Text>
            <Text style={styles.seccionTexto}>
              Glossary words that appear in this galaxy. Tap the speaker to listen.
            </Text>
            {palabrasClave.map((termino) => (
              <TermCard key={String(termino.id ?? termino.palabra)} termino={termino} />
            ))}
          </View>
        ) : null}
      </>
    );
  }

  return (
    <SpaceBackground edges={EDGES} seed="unit-review">
      <ScrollView
        contentContainerStyle={[screenContent, styles.content]}
        showsVerticalScrollIndicator={false}
        testID="unit-review"
      >
        <ScreenTitle title={repaso?.titulo || 'Final Review'} />
        {banco ? (
          <SpaceButton
            title="Start Final Review"
            onPress={() => navigation.navigate(ENGLISH_ROUTES.UNIT_PRACTICE, { unidadId })}
          />
        ) : (
          <Text style={styles.seccionTexto}>
            Practice questions are unavailable for this galaxy.
          </Text>
        )}
        <SpaceButton
          title={mostrarTeoria ? 'Hide Theory' : 'Review Theory'}
          onPress={alternarTeoria}
        />
        {mostrarTeoria ? renderTeoria() : null}
        <SpaceButton
          title="Back to Galaxy"
          variant="secondary"
          onPress={() => navigation.goBack()}
        />
      </ScrollView>
    </SpaceBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  estado: {
    padding: spacing.md,
  },
  seccion: {
    gap: spacing.ms,
  },
  seccionTitulo: {
    fontFamily: fonts.display,
    fontSize: typography.subtitle,
    color: colors.primary,
  },
  seccionTexto: {
    fontFamily: fonts.body,
    fontSize: typography.body,
    lineHeight: typography.body * 1.4,
    color: colors.textMuted,
  },
});
