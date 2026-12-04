// Punto de entrada de la funcionalidad de lecciones de Inglés: pantallas y navegador.
// Lo que no es pantalla (rutas, servicios, claves de caché) está en api.js y se
// reexporta aquí, así que desde fuera basta con importar '../features/lessons'.
export { default as EnglishNavigator } from './navigation/EnglishNavigator';
export { default as GalaxyMapScreen } from './screens/GalaxyMapScreen';
// La pestaña "Glossary" de la tab bar toma la pantalla desde aquí.
export { default as GlossaryScreen } from './screens/GlossaryScreen';
export * from './api';
