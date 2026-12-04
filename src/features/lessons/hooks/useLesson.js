// Dueña: Estrella (T09). Carga una lección de la API con estados de carga y error.
// Optimización: usa la memoria de datos (abre al instante si ya se vio) y, si se conoce
// el cuestionarioId (lo pasa el mapa al navegar), pide la lección y el historial del
// cuestionario EN PARALELO en lugar de uno después del otro.
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';

import { useCachedResource } from '../../../shared/hooks/useCachedResource';
import { getHistorialCuestionario, getLeccion } from '../services/inglesApi';
import { LESSON_STATUS } from '../services/lessons';
import { LESSON_QUERY } from '../services/queryKeys';

const LECCION_NO_ENCONTRADA = 'Lesson not found.';
const ERROR_POR_DEFECTO = 'Could not load the lesson. Please try again.';

// Traduce el error de la API a un mensaje claro para el estudiante.
function mensajeDeError(error) {
  const mensaje = error?.message || '';
  const texto = mensaje.toLowerCase();
  if (texto.includes('no encontrada') || texto.includes('not found')) {
    return LECCION_NO_ENCONTRADA;
  }
  return mensaje || ERROR_POR_DEFECTO;
}

// El historial nunca hace fallar la lección: si no se puede leer, quizPassed queda null.
function pedirHistorial(cuestionarioId) {
  return getHistorialCuestionario(cuestionarioId).catch(() => null);
}

// El marcado manual de Sprint 1 también puede dejar la lección en ESTUDIADO.
// El historial debe confirmar que el estudiante aprobó algún intento.
function calcularQuizPassed(leccion, historial) {
  if (!Array.isArray(historial)) return null;
  const hasApproval = historial.some((intento) => intento.aprobado === true);
  if (hasApproval && leccion.estadoEstudiante === LESSON_STATUS.STUDIED) {
    return true;
  }
  const hasFailedAttempt = historial.some((intento) => intento.aprobado === false);
  return hasFailedAttempt ? false : null;
}

/**
 * @param {string|number} lessonId
 * @param {string|number} [cuestionarioIdHint] si se conoce, el historial se pide en paralelo
 * @returns {{ leccion: object|null, quizPassed: boolean|null, status: string, error: string, retry: () => void }}
 */
export function useLesson(lessonId, cuestionarioIdHint) {
  const cargar = useCallback(async () => {
    if (!lessonId) {
      throw new Error(LECCION_NO_ENCONTRADA);
    }
    const historialAnticipado = cuestionarioIdHint ? pedirHistorial(cuestionarioIdHint) : null;

    let leccion;
    try {
      leccion = await getLeccion(lessonId);
    } catch (e) {
      throw new Error(mensajeDeError(e));
    }
    if (!leccion) {
      throw new Error(LECCION_NO_ENCONTRADA);
    }
    if (leccion.tieneCuestionario !== true || !leccion.cuestionarioId) {
      return { leccion, quizPassed: null };
    }

    const historial =
      historialAnticipado && String(cuestionarioIdHint) === String(leccion.cuestionarioId)
        ? await historialAnticipado
        : await pedirHistorial(leccion.cuestionarioId);
    return { leccion, quizPassed: calcularQuizPassed(leccion, historial) };
  }, [lessonId, cuestionarioIdHint]);

  const { data, status, error, retry, refreshIfStale } = useCachedResource(
    LESSON_QUERY.vistaLeccion(lessonId),
    cargar,
  );

  // Al volver a la lección (por ejemplo, desde el cuestionario) se actualiza si los datos
  // están viejos. Terminar un cuestionario los marca como viejos (inglesApi.js).
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      refreshIfStale();
    }, [refreshIfStale]),
  );

  return {
    leccion: data?.leccion ?? null,
    quizPassed: data?.quizPassed ?? null,
    status,
    error,
    retry,
  };
}
