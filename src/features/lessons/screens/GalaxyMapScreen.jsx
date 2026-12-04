// Dueño: Rubén. Mapa del universo: cada unidad es una galaxia y cada lección un
// planeta. Datos: GET /contenidos/ingles (inglesApi.js); el estado de cada planeta
// sale del campo "estado" que devuelve la API. Nada de datos locales.
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';

import { layout, spacing } from '../../../config/theme';
import ErrorState from '../../../shared/components/ErrorState';
import { MessageBubble, SpaceBackground } from '../../../shared/components/space';
import { ASYNC_STATUS } from '../../../shared/hooks/useAsyncResource';
import { useCachedResource } from '../../../shared/hooks/useCachedResource';
import { useAuth } from '../../auth';
import GalaxyHeader from '../components/galaxy/GalaxyHeader';
import GalaxySection from '../components/galaxy/GalaxySection';
import MapSkeleton from '../components/galaxy/MapSkeleton';
import { useCenterOnCurrentPlanet } from '../hooks/useCenterOnCurrentPlanet';
import { ENGLISH_ROUTES } from '../navigation/routes';
import { buildGalaxies } from '../services/galaxy';
import { getContenidoIngles } from '../services/inglesApi';
import { normalizeUnits } from '../services/lessons';
import { prefetchUnitReview } from '../services/prefetch';
import { LESSON_QUERY } from '../services/queryKeys';

export default function GalaxyMapScreen() {
  const navigation = useNavigation();
  const { usuario } = useAuth();
  const { width: windowWidth } = useWindowDimensions();
  const mapWidth = Math.min(windowWidth - spacing.md * 2, layout.maxContentWidth);

  // Memoria compartida: el mapa aparece al instante con lo último guardado y se
  // actualiza en segundo plano.
  const {
    data: contenido,
    status,
    error,
    retry,
    refreshIfStale,
  } = useCachedResource(LESSON_QUERY.CONTENIDO, getContenidoIngles);
  const galaxies = useMemo(() => buildGalaxies(normalizeUnits(contenido)), [contenido]);

  // Galaxia completa → su agujero negro está disponible: se precargan sus lecciones para
  // que el repaso final abra al instante.
  useEffect(() => {
    galaxies
      .filter((g) => g.total > 0 && g.completed === g.total)
      .forEach((g) =>
        prefetchUnitReview(
          g.id,
          g.planets.map((p) => p.id),
        ),
      );
  }, [galaxies]);

  // Al volver al mapa se actualiza en silencio solo si los datos están viejos. Marcar
  // una lección o terminar un cuestionario los marca como viejos (inglesApi.js), así que
  // el siguiente planeta se desbloquea al volver. La primera vez no hace falta.
  const primerFoco = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (primerFoco.current) {
        primerFoco.current = false;
        return;
      }
      refreshIfStale();
    }, [refreshIfStale]),
  );
  const { scrollRef, onViewportLayout, onSectionLayout, onPathLayout } = useCenterOnCurrentPlanet(
    galaxies,
    mapWidth,
  );

  // Estable entre renders para que los caminos (memo) no se vuelvan a dibujar.
  const handleOpenPlanet = useCallback(
    // cuestionarioId permite a la lección pedir su historial en paralelo.
    (lessonId, cuestionarioId) =>
      navigation.navigate(ENGLISH_ROUTES.LESSON_DETAIL, { lessonId, cuestionarioId }),
    [navigation],
  );

  // Agujero negro de una galaxia completa → repaso final de esa unidad.
  const handleOpenReview = useCallback(
    (unidadId) => navigation.navigate(ENGLISH_ROUTES.UNIT_REVIEW, { unidadId }),
    [navigation],
  );

  function renderContent() {
    if (status === ASYNC_STATUS.LOADING) {
      return <MapSkeleton width={mapWidth} />;
    }
    if (status === ASYNC_STATUS.ERROR) {
      return <ErrorState message={error} onRetry={retry} style={styles.status} />;
    }
    if (galaxies.length === 0) {
      return (
        <MessageBubble style={styles.status}>
          There are no planets to explore yet. Come back soon!
        </MessageBubble>
      );
    }
    return galaxies.map((galaxy) => (
      <GalaxySection
        key={galaxy.id}
        galaxy={galaxy}
        totalGalaxies={galaxies.length}
        width={mapWidth}
        onOpenPlanet={handleOpenPlanet}
        onOpenReview={handleOpenReview}
        onSectionLayout={onSectionLayout}
        onPathLayout={onPathLayout}
      />
    ));
  }

  return (
    <SpaceBackground edges={['top', 'left', 'right']} seed="galaxy-map">
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.content, { width: mapWidth + spacing.md * 2 }]}
        onLayout={onViewportLayout}
      >
        <GalaxyHeader name={usuario?.nombreCompleto} course={usuario?.curso?.nombre} />
        {renderContent()}
      </ScrollView>
    </SpaceBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  status: {
    marginTop: spacing.lg,
  },
});
