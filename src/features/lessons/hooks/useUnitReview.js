// Dueño: Liam (T36). Carga los datos del repaso final de una unidad (galaxia):
// 1. GET /contenidos/ingles → qué lecciones tiene la unidad (y su orden).
// 2. GET /lecciones/:id de cada lección → teoría y ejemplos (máximo 3 a la vez).
// 3. GET /glosarios/ingles → glosario completo, para encontrar las palabras clave.
// Usa solo funciones que ya existen en inglesApi.js; sin conexión usan el caché (T39).
// Optimización: cada dato sale de la caché si ya está (el mapa acaba de traer el
// contenido, las lecciones ya se vieron o se precargaron al completar la unidad) y el
// repaso armado se guarda: al volver a abrirlo aparece al instante.
import { useCallback } from 'react';

import { useCachedResource } from '../../../shared/hooks/useCachedResource';
import { mapWithConcurrency } from '../../../shared/utils/mapWithConcurrency';
import { galaxyName } from '../services/galaxy';
import { loadContenido, loadGlosarioCompleto, loadTeoriaLeccion } from '../services/lessonQueries';
import { normalizeUnits } from '../services/lessons';
import { LESSON_QUERY } from '../services/queryKeys';
import { palabrasClaveDeUnidad } from '../services/review';

const LECCIONES_A_LA_VEZ = 3;
// La teoría y las palabras clave no cambian con el progreso: 5 minutos de copia actual.
const REPASO_MAX_AGE_MS = 5 * 60 * 1000;
const UNIDAD_NO_ENCONTRADA = 'We could not find this galaxy.';
const ERROR_LECCIONES = 'Could not load the lessons of this galaxy. Please try again.';

/**
 * @param {string|number} unidadId
 * @returns {{ repaso: { titulo: string, lecciones: object[], palabrasClave: object[] }|null,
 *   status: string, error: string, retry: () => void }}
 */
export function useUnitReview(unidadId) {
  const cargar = useCallback(async () => {
    const unidades = normalizeUnits(await loadContenido());
    const unidad = unidades.find((u) => u.id === String(unidadId));
    if (!unidad) {
      throw new Error(UNIDAD_NO_ENCONTRADA);
    }

    const [resultados, glosario] = await Promise.all([
      mapWithConcurrency(unidad.lessons, LECCIONES_A_LA_VEZ, (leccion) =>
        loadTeoriaLeccion(leccion.id),
      ),
      // Si el glosario falla, el repaso se muestra igual, sin palabras clave.
      loadGlosarioCompleto().catch(() => []),
    ]);

    // El repaso debe estar completo: si falta una lección, se muestra el error con Retry.
    const fallida = resultados.find((resultado) => !resultado.ok);
    if (fallida) {
      throw new Error(fallida.error?.message || ERROR_LECCIONES);
    }

    const lecciones = resultados.map((resultado, indice) => ({
      ...resultado.value,
      id: unidad.lessons[indice].id,
      numero: indice + 1,
      titulo: resultado.value?.titulo || unidad.lessons[indice].title,
    }));

    return {
      titulo: galaxyName(unidad.title),
      lecciones,
      palabrasClave: palabrasClaveDeUnidad(lecciones, glosario),
    };
  }, [unidadId]);

  const { data, status, error, retry } = useCachedResource(
    LESSON_QUERY.repasoUnidad(unidadId),
    cargar,
    { maxAge: REPASO_MAX_AGE_MS },
  );
  return { repaso: data, status, error, retry };
}
