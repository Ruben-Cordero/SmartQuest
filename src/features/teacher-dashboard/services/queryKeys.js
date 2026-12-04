// Claves de la memoria de datos (src/shared/cache/queryCache.js) del panel docente.
export const TEACHER_QUERY = {
  // Estudiantes del curso + lecciones de Inglés (lo primero que se muestra).
  courseBase: (cursoId) => `docente:curso:${cursoId}:base`,
  // Actividad de todo el curso (estado, fecha y nota por estudiante y lección).
  courseActivity: (cursoId) => `docente:curso:${cursoId}:actividad`,
  // Detalle crudo de un estudiante en una lección (lo comparten dashboard y detalle).
  detail: (estudianteId, leccionId) => `docente:detalle:${estudianteId}:${leccionId}`,
  // Actividad de un estudiante (pantalla de detalle).
  studentActivity: (estudianteId) => `docente:estudiante:${estudianteId}`,
};

// Cuánto tiempo se consideran frescos los datos del panel antes de volver a pedirlos.
export const TEACHER_MAX_AGE = 60 * 1000;
