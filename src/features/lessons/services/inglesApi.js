import { APP_SLUG } from '../../../config/apiConfig';
import apiClient, { pedir } from '../../../shared/services/apiClient';
import { invalidateCache } from '../../../shared/cache/queryCache';
import { CACHE_KEYS, conCache } from '../../../shared/services/offlineCache';
import { PROGRESS_QUERY_PREFIXES } from './queryKeys';

// Las tres LECTURAS (contenido, lección y glosario) pasan por conCache (T39): si no
// hay conexión, devuelven la última respuesta guardada. Las ESCRITURAS no usan caché.

// Tras una escritura que cambia el progreso, las copias del contenido y de las lecciones
// quedan viejas: las pantallas las vuelven a pedir al mostrarse (useCachedResource).
function marcarProgresoViejo(respuesta) {
  invalidateCache(...PROGRESS_QUERY_PREFIXES);
  return respuesta;
}

/** GET /contenidos/{APP_SLUG}: la materia con su árbol de unidades y lecciones. */
export function getContenidoIngles() {
  return conCache(CACHE_KEYS.CONTENIDO, () =>
    pedir(
      () => apiClient.get(`/contenidos/${APP_SLUG}`),
      'Could not load the lessons. Please try again.',
    ),
  );
}

/** GET /lecciones/:id: contenido y teoría de una lección. */
export function getLeccion(id) {
  return conCache(CACHE_KEYS.leccion(id), () =>
    pedir(
      () => apiClient.get(`/lecciones/${encodeURIComponent(id)}`),
      'Could not load the lesson. Please try again.',
    ),
  );
}

/** POST /lecciones/:id/marcar-estudiado: marca como estudiada una lección SIN cuestionario. */
export function marcarEstudiado(id) {
  return pedir(
    () => apiClient.post(`/lecciones/${encodeURIComponent(id)}/marcar-estudiado`),
    'Could not mark the lesson as studied. Please try again.',
  ).then(marcarProgresoViejo);
}

export function iniciarCuestionario(cuestionarioId) {
  return pedir(
    () => apiClient.post(`/cuestionarios/${encodeURIComponent(cuestionarioId)}/iniciar`),
    'Could not start the quiz. Please try again.',
  );
}

export function responderPregunta(intentoId, preguntaId, opcionId) {
  return pedir(
    () =>
      apiClient.post(`/intentos/${encodeURIComponent(intentoId)}/responder`, {
        preguntaId,
        opcionSeleccionadaId: opcionId,
      }),
    'Could not submit your answer. Please try again.',
  );
}

export function finalizarCuestionario(intentoId) {
  return pedir(
    () => apiClient.post(`/intentos/${encodeURIComponent(intentoId)}/finalizar`),
    'Could not finish the quiz. Please try again.',
  ).then(marcarProgresoViejo);
}

export function getHistorialCuestionario(cuestionarioId) {
  return pedir(
    () => apiClient.get(`/cuestionarios/${encodeURIComponent(cuestionarioId)}/historial`),
    'Could not load the quiz history.',
  );
}

// Sin conexión, la búsqueda se hace sobre el glosario guardado (solo como respaldo:
// con conexión la búsqueda la sigue haciendo la API).
function filtrarGlosarioGuardado(terminos, texto) {
  const lista = Array.isArray(terminos) ? terminos : [];
  if (!texto) return lista;
  const buscado = texto.toLowerCase();
  return lista.filter((termino) =>
    [termino?.palabra, termino?.definicion, termino?.ejemplo].some(
      (campo) => typeof campo === 'string' && campo.toLowerCase().includes(buscado),
    ),
  );
}

/**
 * GET /glosarios/{APP_SLUG}: lista el glosario o busca en él.
 * El parámetro ?q= solo se envía si q tiene texto. Solo se guarda en caché el
 * glosario completo (sin texto); una búsqueda sin conexión filtra esa copia.
 */
export function buscarGlosario(q) {
  const texto = typeof q === 'string' ? q.trim() : '';
  const peticion = () =>
    pedir(
      () => apiClient.get(`/glosarios/${APP_SLUG}`, { params: texto ? { q: texto } : undefined }),
      'Could not load the glossary. Please try again.',
    );

  if (!texto) {
    return conCache(CACHE_KEYS.GLOSARIO, peticion);
  }
  return conCache(CACHE_KEYS.GLOSARIO, peticion, {
    guardar: false,
    adaptarGuardado: (guardado) => filtrarGlosarioGuardado(guardado, texto),
  });
}
