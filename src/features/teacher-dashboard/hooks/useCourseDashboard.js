// Dueño: Rubén. Carga todo lo que necesita el dashboard de un curso:
// 1. estudiantes del curso (GET /docente/cursos/:id/estudiantes),
// 2. lecciones de Inglés (GET /contenidos/ingles),
// 3. el detalle de cada estudiante en cada lección (GET /docente/estudiantes/:id/lecciones/:id),
//    de a pocos a la vez. La API no tiene una ruta que resuma un curso entero.
import { useCallback } from 'react';

import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { mapWithConcurrency } from '../../../shared/utils/mapWithConcurrency';
import { getContenidoIngles, normalizeUnits } from '../../lessons';
import { activityKey, buildCourseStats, flattenLessons, toActivity } from '../services/courseStats';
import { getDetalleLeccionEstudiante, getEstudiantesCurso } from '../services/teacherApi';
import { prepareStudents } from '../services/teacherDashboard';

// 8 a la vez: probado contra la API (16 detalles en ~6 s) sin saturar el servidor compartido.
const PETICIONES_SIMULTANEAS = 8;

export function useCourseDashboard(cursoId) {
  const cargar = useCallback(async () => {
    // La lista del curso va primero: si es un curso ajeno, su 403 llega a la pantalla.
    const [lista, contenido] = await Promise.all([
      getEstudiantesCurso(cursoId),
      getContenidoIngles(),
    ]);
    const students = prepareStudents(lista?.estudiantes);
    const lessons = flattenLessons(normalizeUnits(contenido));

    const pares = students.flatMap((s) => lessons.map((l) => ({ s, l })));
    const resultados = await mapWithConcurrency(pares, PETICIONES_SIMULTANEAS, ({ s, l }) =>
      getDetalleLeccionEstudiante(s.id, l.id),
    );

    const activities = new Map();
    let fallidos = 0;
    resultados.forEach((r, i) => {
      const { s, l } = pares[i];
      if (r.ok) activities.set(activityKey(s.id, l.id), toActivity(r.value));
      else fallidos += 1;
    });

    return {
      students,
      lessons,
      stats: buildCourseStats(students, lessons, activities),
      incomplete: fallidos > 0,
    };
  }, [cursoId]);

  return useAsyncResource(cargar);
}
