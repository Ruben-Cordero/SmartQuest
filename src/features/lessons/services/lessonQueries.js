// Dueño: Rubén. Lecturas del módulo de Inglés que primero miran la caché (copia reciente
// en memoria o en el teléfono) y solo piden a la API si hace falta. Las usan la precarga
// y las pantallas que reúnen varios datos (por ejemplo, el repaso de una unidad).
import { isFresh, readCache } from '../../../shared/cache/queryCache';
import { buscarGlosario, getContenidoIngles, getLeccion } from './inglesApi';
import { LESSON_QUERY } from './queryKeys';

export const CONTENIDO_MAX_AGE_MS = 30 * 1000;
export const GLOSARIO_MAX_AGE_MS = 5 * 60 * 1000;

async function copiaRecienteOPedir(clave, maxAge, pedir) {
  const copia = await readCache(clave);
  return isFresh(copia, maxAge) ? copia.data : pedir();
}

/** Contenido de Inglés (unidades, lecciones y progreso). */
export function loadContenido() {
  return copiaRecienteOPedir(LESSON_QUERY.CONTENIDO, CONTENIDO_MAX_AGE_MS, getContenidoIngles);
}

/** Glosario completo. */
export function loadGlosarioCompleto() {
  return copiaRecienteOPedir(LESSON_QUERY.GLOSARIO, GLOSARIO_MAX_AGE_MS, () => buscarGlosario(''));
}

/**
 * Teoría de una lección: usa cualquier copia guardada, aunque sea antigua, porque el
 * texto de la lección no cambia cuando el estudiante avanza (solo cambia su estado, que
 * aquí no se usa). Si no hay copia, la pide a la API.
 */
export async function loadTeoriaLeccion(id) {
  const copia = await readCache(LESSON_QUERY.leccion(id));
  return copia ? copia.data : getLeccion(id);
}
