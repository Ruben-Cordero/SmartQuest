// Dueño: Rubén. Actividad de un estudiante en todas las lecciones de Inglés:
// estadísticas (hechas, nota promedio, última actividad, horas) y el detalle crudo de
// cada lección, para mostrar sus intentos sin volver a pedirlos.
import { useCallback } from 'react';

import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { mapWithConcurrency } from '../../../shared/utils/mapWithConcurrency';
import { getContenidoIngles, normalizeUnits } from '../../lessons';
import { buildStudentStats, flattenLessons, toActivity } from '../services/courseStats';
import { getDetalleLeccionEstudiante } from '../services/teacherApi';

// 8 a la vez: probado contra la API (16 detalles en ~6 s) sin saturar el servidor compartido.
const PETICIONES_SIMULTANEAS = 8;

export function useStudentActivity(estudianteId) {
  const cargar = useCallback(async () => {
    const contenido = await getContenidoIngles();
    const units = normalizeUnits(contenido).filter((u) => u.lessons.length > 0);
    const lessons = flattenLessons(units);

    const resultados = await mapWithConcurrency(lessons, PETICIONES_SIMULTANEAS, (l) =>
      getDetalleLeccionEstudiante(estudianteId, l.id),
    );
    const details = new Map();
    resultados.forEach((r, i) => {
      if (r.ok) details.set(lessons[i].id, r.value);
    });
    // Si no se pudo leer ninguna lección (por ejemplo, 403), se informa como error.
    if (lessons.length > 0 && details.size === 0) {
      throw resultados.find((r) => !r.ok)?.error ?? new Error('Could not load the activity.');
    }

    return {
      units,
      details,
      stats: buildStudentStats(lessons, (id) => toActivity(details.get(id))),
      incomplete: details.size < lessons.length,
    };
  }, [estudianteId]);

  return useAsyncResource(cargar);
}
