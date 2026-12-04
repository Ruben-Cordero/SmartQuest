// Parte pública del módulo de Inglés SIN pantallas: rutas, servicios y claves de caché.
// La usan otras funcionalidades que no necesitan (o no pueden) cargar las pantallas.
// Por ejemplo, el quiz: sus pantallas viven dentro del navegador de Inglés, así que si
// importara index.js se formaría un ciclo lessons → quiz → lessons.
export { ENGLISH_ROUTES, FULL_SCREEN_ROUTES } from './navigation/routes';
export {
  finalizarCuestionario,
  getContenidoIngles,
  iniciarCuestionario,
  responderPregunta,
} from './services/inglesApi';
export { normalizeUnits } from './services/lessons';
export { prefetchStudentData } from './services/prefetch';
export { LESSON_QUERY } from './services/queryKeys';
