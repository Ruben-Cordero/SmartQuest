// Dueña: Estrella (T09). Carga una lección de la API con estados de carga y error.
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';

import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { getHistorialCuestionario, getLeccion } from '../services/inglesApi';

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
    if (leccion?.tieneCuestionario !== true || !leccion.cuestionarioId) {
      return { leccion, quizPassed: null };
    }

    // El estado ESTUDIADO también puede venir del marcado manual de Sprint 1.
    // Solo el intento con nota vigente confirma el estado actual del cuestionario.
    try {
      const historial = await getHistorialCuestionario(leccion.cuestionarioId);
      const vigente = historial?.find((intento) => intento.esNotaVigente === true);
      const quizPassed = typeof vigente?.aprobado === 'boolean' ? vigente.aprobado : null;
      return { leccion, quizPassed };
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
