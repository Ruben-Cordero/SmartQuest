// Punto de entrada de la funcionalidad de lecciones de Inglés.
export { default as EnglishNavigator } from './navigation/EnglishNavigator';
export { ENGLISH_ROUTES, FULL_SCREEN_ROUTES } from './navigation/routes';
export { default as GalaxyMapScreen } from './screens/GalaxyMapScreen';
// Datos de Inglés que reutiliza el panel docente (T28).
export { getContenidoIngles } from './services/inglesApi';
export { normalizeUnits } from './services/lessons';
// La pestaña "Glossary" de la tab bar toma la pantalla desde aquí.
export { default as GlossaryScreen } from './screens/GlossaryScreen';
