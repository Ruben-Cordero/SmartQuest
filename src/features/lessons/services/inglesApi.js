import { APP_SLUG } from '../../../config/apiConfig';
import apiClient, { pedir } from '../../../shared/services/apiClient';

/** GET /contenidos/{APP_SLUG}: la materia con su árbol de unidades y lecciones. */
export function getContenidoIngles() {
  return pedir(
    () => apiClient.get(`/contenidos/${APP_SLUG}`),
    'Could not load the lessons. Please try again.',
  );
}

/** GET /lecciones/:id: contenido y teoría de una lección. */
export function getLeccion(id) {
  return pedir(
    () => apiClient.get(`/lecciones/${encodeURIComponent(id)}`),
    'Could not load the lesson. Please try again.',
  );
}

/** POST /lecciones/:id/marcar-estudiado: marca como estudiada una lección SIN cuestionario. */
export function marcarEstudiado(id) {
  return pedir(
    () => apiClient.post(`/lecciones/${encodeURIComponent(id)}/marcar-estudiado`),
    'Could not mark the lesson as studied. Please try again.',
  );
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
  );
}

export function getHistorialCuestionario(cuestionarioId) {
  return pedir(
    () => apiClient.get(`/cuestionarios/${encodeURIComponent(cuestionarioId)}/historial`),
    'Could not load the quiz history.',
  );
}

/**
 * GET /glosarios/{APP_SLUG}: lista el glosario o busca en él.
 * El parámetro ?q= solo se envía si q tiene texto.
 */
export function buscarGlosario(q) {
  const texto = typeof q === 'string' ? q.trim() : '';
  return pedir(
    () => apiClient.get(`/glosarios/${APP_SLUG}`, { params: texto ? { q: texto } : undefined }),
    'Could not load the glossary. Please try again.',
  );
}
