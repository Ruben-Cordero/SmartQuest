// Dueño: Rubén. Lógica pura del panel docente (sin React): adapta las respuestas de
// teacherApi.js (Marvin) a lo que muestran las pantallas.

/** Promedio con un decimal ("5.8") o null si el estudiante no tiene notas. */
export function formatGrade(value) {
  const numero = typeof value === 'number' ? value : Number(value);
  if (value === null || value === undefined || value === '' || !Number.isFinite(numero)) {
    return null;
  }
  return numero.toFixed(1);
}

/**
 * Estudiantes de GET /docente/cursos/:cursoId/estudiantes, ordenados por nombre.
 * @returns {Array<{ id: string, name: string, username: string, progress: number,
 *   unitsDone: number, unitsTotal: number, average: string|null }>}
 */
export function prepareStudents(estudiantes) {
  return (Array.isArray(estudiantes) ? estudiantes : [])
    .filter((e) => e?.estudianteId != null)
    .map((e) => ({
      id: String(e.estudianteId),
      name: e.nombreCompleto || e.username || 'No name',
      username: e.username ?? '',
      progress: Math.min(Math.max(Number(e.porcentajeAvance) || 0, 0), 100),
      unitsDone: Number(e.unidadesEstudiadas) || 0,
      unitsTotal: Number(e.totalUnidades) || 0,
      average: formatGrade(e.promedioNotas),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
}

export const ATTEMPT_KIND = {
  NO_QUIZ: 'no-quiz',
  NO_ATTEMPTS: 'no-attempts',
  ATTEMPT: 'attempt',
};

/**
 * Adapta GET /docente/estudiantes/:id/lecciones/:leccionId. La API responde de 3 formas:
 * - lección sin cuestionario: { tieneCuestionario: false, estadoLeccion, fechaCompletado }
 * - sin intentos: { intentosRealizados: 0, ... }
 * - con intentos: { notaVigente, aprobado, aciertosTotales, desaciertosTotales, detallePreguntas }
 */
export function prepareLessonAttempt(data) {
  if (!data || data.tieneCuestionario === false) {
    return {
      kind: ATTEMPT_KIND.NO_QUIZ,
      studied: data?.estadoLeccion === 'ESTUDIADO',
      completedAt: data?.fechaCompletado ?? null,
    };
  }
  const preguntas = Array.isArray(data.detallePreguntas) ? data.detallePreguntas : [];
  if (data.intentosRealizados === 0 || preguntas.length === 0) {
    return { kind: ATTEMPT_KIND.NO_ATTEMPTS };
  }
  return {
    kind: ATTEMPT_KIND.ATTEMPT,
    grade: formatGrade(data.notaVigente),
    passed: data.aprobado === true,
    correct: Number(data.aciertosTotales) || 0,
    wrong: Number(data.desaciertosTotales) || 0,
    date: data.fechaEjecucion ?? null,
    answers: [...preguntas]
      .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
      .map((p) => ({
        id: String(p.preguntaId ?? p.orden),
        number: p.orden,
        question: p.enunciado ?? '',
        correct: p.acerto === true,
        given: p.respuestaDadaTexto ?? '',
        expected: p.respuestaCorrectaTexto ?? '',
        explanation: p.solucionExplicacion ?? '',
      })),
  };
}

/** Fecha corta en inglés ("Dec 1, 2026") o null. */
export function formatDate(iso) {
  if (!iso) return null;
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return null;
  return fecha.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
