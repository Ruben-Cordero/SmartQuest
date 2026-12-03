// Dueña: Estrella (T09). Carga una lección de la API con estados de carga y error.
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';

import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { getHistorialCuestionario, getLeccion } from '../services/inglesApi';
import { LESSON_STATUS } from '../services/lessons';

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

/**
 * @param {string|number} lessonId
 * @returns {{ leccion: object|null, quizPassed: boolean|null, status: string, error: string, retry: () => void }}
 */
export function useLesson(lessonId) {
  const cargar = useCallback(async () => {
    if (!lessonId) {
      throw new Error(LECCION_NO_ENCONTRADA);
    }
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

    // El marcado manual de Sprint 1 también puede dejar la lección en ESTUDIADO.
    // El historial debe confirmar que el estudiante aprobó algún intento.
    try {
      const historial = await getHistorialCuestionario(leccion.cuestionarioId);
      const hasApproval = historial?.some((intento) => intento.aprobado === true);
      if (hasApproval && leccion.estadoEstudiante === LESSON_STATUS.STUDIED) {
        return { leccion, quizPassed: true };
      }
      const hasFailedAttempt = historial?.some((intento) => intento.aprobado === false);
      return { leccion, quizPassed: hasFailedAttempt ? false : null };
    } catch {
      return { leccion, quizPassed: null };
    }
  }, [lessonId]);

  const { data, status, error, retry, refresh } = useAsyncResource(cargar);
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      refresh();
    }, [refresh]),
  );
  return {
    leccion: data?.leccion ?? null,
    quizPassed: data?.quizPassed ?? null,
    status,
    error,
    retry,
  };
}
