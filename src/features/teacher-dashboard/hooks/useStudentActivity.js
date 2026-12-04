// Dueño: Rubén. Actividad de un estudiante en todas las lecciones de Inglés:
// estadísticas (hechas, nota promedio, última actividad, horas) y el detalle crudo de
// cada lección, para mostrar sus intentos sin volver a pedirlos.
// Optimización: cada lección se pide con la MISMA clave de memoria que el dashboard del
// curso, así que al venir desde el dashboard los datos ya están y la pantalla aparece al
// instante. El resultado se guarda en el teléfono para reabrirla rápido.
import { useCallback } from 'react';

import { useCachedResource } from '../../../shared/hooks/useCachedResource';
import { mapWithConcurrency } from '../../../shared/utils/mapWithConcurrency';
import { normalizeUnits } from '../../lessons/api';
import { buildStudentStats, flattenLessons, toActivity } from '../services/courseStats';
import { TEACHER_MAX_AGE, TEACHER_QUERY } from '../services/queryKeys';
import { loadEnglishContent, loadStudentLesson } from '../services/teacherQueries';

const PETICIONES_SIMULTANEAS = 8;

export function useStudentActivity(estudianteId) {
  const cargar = useCallback(async () => {
    const contenido = await loadEnglishContent();
    const units = normalizeUnits(contenido).filter((u) => u.lessons.length > 0);
    const lessons = flattenLessons(units);

    const resultados = await mapWithConcurrency(lessons, PETICIONES_SIMULTANEAS, (l) =>
      loadStudentLesson(estudianteId, l.id),
    );
    // Objeto simple (no Map) para poder guardarlo en el teléfono.
    const details = {};
    resultados.forEach((r, i) => {
      if (r.ok) details[lessons[i].id] = r.value;
    });
    // Si no se pudo leer ninguna lección (por ejemplo, 403), se informa como error.
    if (lessons.length > 0 && Object.keys(details).length === 0) {
      throw resultados.find((r) => !r.ok)?.error ?? new Error('Could not load the activity.');
    }

    return {
      units,
      details,
      stats: buildStudentStats(lessons, (id) => toActivity(details[id])),
      incomplete: Object.keys(details).length < lessons.length,
    };
  }, [estudianteId]);

  return useCachedResource(TEACHER_QUERY.studentActivity(estudianteId), cargar, {
    maxAge: TEACHER_MAX_AGE,
  });
}
