// Claves de la caché del módulo de Inglés. Son las mismas que usa la copia offline
// (CACHE_KEYS de offlineCache.js), así una sola copia sirve para las dos cosas.
import { CACHE_KEYS } from '../../../shared/services/offlineCache';

export const LESSON_QUERY = {
  CONTENIDO: CACHE_KEYS.CONTENIDO,
  GLOSARIO: CACHE_KEYS.GLOSARIO,
  leccion: CACHE_KEYS.leccion,
  // Lo que muestra la pantalla de la lección (lección + si aprobó el cuestionario). Va
  // aparte de la copia offline de la lección, pero empieza igual: se invalida con ella.
  vistaLeccion: (id) => `${CACHE_KEYS.leccion(id)}:vista`,
  // Repaso final de una unidad (teoría de sus lecciones + palabras clave).
  repasoUnidad: (unidadId) => `repaso-unidad-${unidadId}`,
};

// Lo que cambia cuando el estudiante avanza (marca una lección o termina un cuestionario):
// el contenido (trae el progreso de cada lección) y todas las lecciones guardadas.
export const PROGRESS_QUERY_PREFIXES = [CACHE_KEYS.CONTENIDO, CACHE_KEYS.leccion('')];
