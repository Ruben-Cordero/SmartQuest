// Dueño: Rubén. Cargas del panel docente conectadas a la memoria de datos: las usan
// los hooks y la precarga, así comparten los mismos datos y un solo pedido por clave.
import { fetchQuery, isFresh, readCache } from '../../../shared/cache/queryCache';
import { getContenidoIngles, LESSON_QUERY, normalizeUnits } from '../../lessons/api';
import { flattenLessons } from './courseStats';
import { TEACHER_MAX_AGE, TEACHER_QUERY } from './queryKeys';
import { getDetalleLeccionEstudiante, getEstudiantesCurso } from './teacherApi';
import { prepareStudents } from './teacherDashboard';

/**
 * Lecciones de Inglés (misma copia que el mapa del estudiante). Si la copia es reciente
 * no se pide nada; si no, getContenidoIngles() la pide y la guarda (y comparte el pedido
 * si ya hay uno en curso).
 */
export async function loadEnglishContent({ force = false } = {}) {
  const copia = force ? null : await readCache(LESSON_QUERY.CONTENIDO);
  if (isFresh(copia, TEACHER_MAX_AGE)) return copia.data;
  return getContenidoIngles();
}

/** Estudiantes del curso + lecciones: lo primero que muestra el dashboard (~2 s). */
export async function loadCourseBase(cursoId, { force = false } = {}) {
  const [lista, contenido] = await Promise.all([
    getEstudiantesCurso(cursoId),
    loadEnglishContent({ force }),
  ]);
  return {
    students: prepareStudents(lista?.estudiantes),
    lessons: flattenLessons(normalizeUnits(contenido)),
  };
}

/** Detalle de un estudiante en una lección (compartido entre dashboard y detalle). */
export function loadStudentLesson(estudianteId, leccionId, { force = false } = {}) {
  return fetchQuery(
    TEACHER_QUERY.detail(estudianteId, leccionId),
    () => getDetalleLeccionEstudiante(estudianteId, leccionId),
    // Solo en memoria: la actividad del curso y del estudiante ya se guardan resumidas.
    { maxAge: TEACHER_MAX_AGE, force, persist: false },
  );
}

/** Base de un curso, compartiendo el pedido con la precarga si ya está en curso. */
export function fetchCourseBase(cursoId) {
  return fetchQuery(TEACHER_QUERY.courseBase(cursoId), () => loadCourseBase(cursoId), {
    force: true,
  });
}

/**
 * Precarga en segundo plano lo que el docente verá primero (la base de cada curso), para
 * que al tocar un curso el dashboard aparezca de inmediato. Nunca muestra errores.
 */
export function prefetchTeacherData(cursos) {
  for (const curso of Array.isArray(cursos) ? cursos : []) {
    if (curso?.id == null) continue;
    fetchQuery(TEACHER_QUERY.courseBase(curso.id), () => loadCourseBase(curso.id), {
      maxAge: TEACHER_MAX_AGE,
      persist: true,
    }).catch(() => {});
  }
}
