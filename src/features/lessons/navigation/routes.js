// Nombres de las rutas internas del módulo de Inglés.
// - LESSON_DETAIL recibe { lessonId } (leer con route.params.lessonId).
// - QUIZ y QUIZ_RESULT: cuestionario de una lección y su resultado (Sprint 2).
// - UNIT_REVIEW recibe { unidadId }: repaso final de una galaxia (agujero negro).
// El glosario no es una ruta del módulo: es la pestaña MAIN_TABS.GLOSSARY.
export const ENGLISH_ROUTES = {
  TOPICS: 'EnglishTopics',
  LESSON_DETAIL: 'EnglishLessonDetail',
  QUIZ: 'EnglishQuiz',
  QUIZ_RESULT: 'EnglishQuizResult',
  UNIT_REVIEW: 'EnglishUnitReview',
  UNIT_PRACTICE: 'EnglishUnitPractice',
};

// Rutas en las que se oculta la barra de pestañas para usar toda la pantalla.
export const FULL_SCREEN_ROUTES = [
  ENGLISH_ROUTES.LESSON_DETAIL,
  ENGLISH_ROUTES.QUIZ,
  ENGLISH_ROUTES.QUIZ_RESULT,
  ENGLISH_ROUTES.UNIT_PRACTICE,
];
