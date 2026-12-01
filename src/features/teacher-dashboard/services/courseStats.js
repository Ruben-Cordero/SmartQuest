// Dueño: Rubén. Estadísticas del panel docente (lógica pura, sin React).
// Todo sale de la API: GET /docente/estudiantes/:id/lecciones/:leccionId devuelve,
// por estudiante y lección, el estado (ESTUDIADO | PENDIENTE), la fecha en que se
// completó (fechaCompletado) o la del intento vigente del cuestionario (fechaEjecucion)
// y la nota vigente. La API NO registra cuánto tiempo practica cada estudiante: las
// "horas" son la hora del día en que se completó cada actividad.

export const ACTIVITY_STATE = {
  DONE: 'done',
  PENDING: 'pending',
};

const HOURS_IN_DAY = 24;

/** Resume el detalle crudo de la API para un estudiante en una lección. */
export function toActivity(detail) {
  if (!detail) return null;
  const nota = Number(detail.notaVigente);
  return {
    done: detail.estadoLeccion === 'ESTUDIADO',
    date: detail.fechaEjecucion ?? detail.fechaCompletado ?? null,
    grade: detail.notaVigente != null && Number.isFinite(nota) ? nota : null,
    hasQuiz: detail.tieneCuestionario === true,
  };
}

/** Promedio de los números válidos, o null si no hay ninguno. */
export function average(values) {
  const numeros = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (numeros.length === 0) return null;
  return numeros.reduce((a, b) => a + b, 0) / numeros.length;
}

/** Cuántas actividades se completaron en cada hora del día (hora local del teléfono). */
export function hourHistogram(dates) {
  const horas = Array.from({ length: HOURS_IN_DAY }, () => 0);
  for (const valor of dates) {
    const fecha = new Date(valor);
    if (!Number.isNaN(fecha.getTime())) horas[fecha.getHours()] += 1;
  }
  return horas;
}

/** "12 AM", "5 PM"… */
export function hourLabel(hour) {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** Las lecciones de normalizeUnits() en una sola lista ordenada, con su unidad. */
export function flattenLessons(units) {
  return (Array.isArray(units) ? units : []).flatMap((unidad) =>
    unidad.lessons.map((leccion) => ({
      id: leccion.id,
      title: leccion.title,
      unitTitle: unidad.title,
    })),
  );
}

export function activityKey(studentId, lessonId) {
  return `${studentId}:${lessonId}`;
}

/**
 * Estadísticas de un estudiante a partir de sus actividades.
 * @param {Array} lessons de flattenLessons()
 * @param {(lessonId: string) => object|null} getActivity
 */
export function buildStudentStats(lessons, getActivity) {
  const actividades = lessons.map((l) => getActivity(l.id));
  const fechas = actividades.map((a) => a?.date).filter(Boolean);
  const ultima = fechas.length
    ? fechas.reduce((a, b) => (new Date(a) > new Date(b) ? a : b))
    : null;
  return {
    done: actividades.filter((a) => a?.done).length,
    total: lessons.length,
    averageGrade: average(actividades.map((a) => a?.grade)),
    quizzesTaken: actividades.filter((a) => a?.grade != null).length,
    lastActivity: ultima,
    dates: fechas,
    hours: hourHistogram(fechas),
    states: actividades.map((a) => (a?.done ? ACTIVITY_STATE.DONE : ACTIVITY_STATE.PENDING)),
  };
}

/**
 * Estadísticas de un curso.
 * @param {Array} students de prepareStudents() (id, name…)
 * @param {Array} lessons de flattenLessons()
 * @param {Map<string, object|null>} activities clave activityKey(estudiante, lección)
 */
export function buildCourseStats(students, lessons, activities) {
  const filas = students.map((s) => ({
    id: s.id,
    name: s.name,
    ...buildStudentStats(
      lessons,
      (lessonId) => activities.get(activityKey(s.id, lessonId)) ?? null,
    ),
  }));

  const hechas = filas.reduce((n, f) => n + f.done, 0);
  const posibles = filas.length * lessons.length;
  const notas = filas.flatMap((f) =>
    lessons.map((l) => activities.get(activityKey(f.id, l.id))?.grade ?? null),
  );

  return {
    kpis: {
      students: filas.length,
      activitiesDone: hechas,
      activitiesTotal: posibles,
      completion: posibles > 0 ? hechas / posibles : 0,
      averageGrade: average(notas),
      quizzesTaken: notas.filter((n) => n != null).length,
      activeStudents: filas.filter((f) => f.done > 0).length,
    },
    rows: filas,
    // Ranking para el gráfico de barras: más lecciones primero; empate por nombre.
    ranking: [...filas].sort(
      (a, b) => b.done - a.done || a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }),
    ),
    perLesson: lessons.map((l, i) => ({
      id: l.id,
      title: l.title,
      done: filas.filter((f) => f.states[i] === ACTIVITY_STATE.DONE).length,
      total: filas.length,
    })),
    hours: hourHistogram(filas.flatMap((f) => f.dates)),
  };
}
