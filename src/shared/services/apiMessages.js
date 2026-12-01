// Traducción al inglés de los mensajes que devuelve la API central (vienen en español).
// Fuente: la documentación en /api/docs y respuestas reales. Si la docente agrega
// mensajes nuevos, súmalos aquí; mientras tanto se usa el texto genérico por código.

const KNOWN_MESSAGES = {
  // Sesión y permisos
  'Credenciales inválidas': 'Incorrect username or password.',
  'Se requiere nombre de usuario y contraseña': 'Enter your username and password.',
  'Token de autenticación no proporcionado': 'Your session has expired. Please log in again.',
  'No autorizado': 'Your session has expired. Please log in again.',
  'Acceso denegado': "You don't have permission to do this.",
  'Permisos insuficientes. Se requiere rol: DOCENTE': 'Only teachers can do this.',
  'No tienes permisos de supervisión sobre este curso': 'You are not assigned to this course.',
  'El nombre de usuario ya está en uso': 'That username is already taken.',
  // Contenidos y lecciones
  'Contenido académico no encontrado': 'We could not find this subject.',
  'Este contenido académico se encuentra deshabilitado': 'This subject is not available right now.',
  'Lección no encontrada': 'Lesson not found.',
  'Esta lección posee un cuestionario. Debe aprobarse con al menos 4 aciertos de 5 para marcarse como estudiada':
    'This lesson has a quiz. Pass it with at least 4 out of 5 correct answers to complete it.',
  // Cuestionarios
  'Esta pregunta ya ha sido confirmada y no puede ser modificada':
    'This answer was already confirmed.',
  // Docente
  'Estudiante no encontrado': 'Student not found.',
};

const BY_STATUS = {
  400: 'The request could not be completed. Please check the data and try again.',
  401: 'Your session has expired. Please log in again.',
  403: "You don't have permission to do this.",
  404: 'We could not find what you were looking for.',
  409: 'This action conflicts with existing data.',
  500: 'Something went wrong on the server. Please try again later.',
};

/**
 * @param {string} [message] el campo message que envió la API
 * @param {number} [status] código HTTP de la respuesta
 * @returns {string|null} el mensaje en inglés, o null si no se puede saber
 */
export function translateApiMessage(message, status) {
  const texto = typeof message === 'string' ? message.trim() : '';
  if (KNOWN_MESSAGES[texto]) {
    return KNOWN_MESSAGES[texto];
  }
  if (BY_STATUS[status]) {
    return BY_STATUS[status];
  }
  if (status >= 500) {
    return BY_STATUS[500];
  }
  return null;
}
