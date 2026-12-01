import apiClient, { pedir } from '../../../shared/services/apiClient';

export function getEstudiantesCurso(cursoId) {
  return pedir(
    () => apiClient.get(`/docente/cursos/${encodeURIComponent(cursoId)}/estudiantes`),
    'Could not load the students in this course. Please try again.',
  );
}

export function getDetalleLeccionEstudiante(estudianteId, leccionId) {
  return pedir(
    () =>
      apiClient.get(
        `/docente/estudiantes/${encodeURIComponent(estudianteId)}/lecciones/${encodeURIComponent(leccionId)}`,
      ),
    "Could not load the student's lesson details. Please try again.",
  );
}
