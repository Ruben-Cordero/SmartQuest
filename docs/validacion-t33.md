# SmartQuest · Validación técnica de T33

La revisión cubre el flujo de lección, cuestionario, resultados y progreso en `feature/estrella`, a partir del commit `64f62b0`. La implementación de T22 está integrada en el historial mediante `70ce597`.

## Revisión estática del flujo

| Tramo                            | Comportamiento observado en el código                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mapa → detalle                   | `GalaxyMapScreen` navega a `ENGLISH_ROUTES.LESSON_DETAIL` con `{ lessonId }`. `LessonDetailScreen` usa ese parámetro para solicitar la lección mediante `useLesson` y `GET /lecciones/:id`.                                                                                                                                                                                                                                 |
| Detalle → cuestionario           | `LessonAction` ofrece la acción de cuestionario cuando `tieneCuestionario === true` y el detalle contiene `cuestionarioId`. `LessonDetailScreen` navega a `ENGLISH_ROUTES.QUIZ` con `{ cuestionarioId, leccionId }`. `leccionId` se toma de la respuesta y usa `lessonId` como respaldo.                                                                                                                                    |
| Rutas y recepción                | `EnglishNavigator` registra detalle, cuestionario y resultados en el mismo stack. `QuizScreen` lee ambos identificadores y requiere que estén presentes para montar el intento. `useQuiz` pasa `cuestionarioId` a `iniciarCuestionario`. `leccionId` se conserva como contexto de navegación.                                                                                                                               |
| Lección sin cuestionario         | `LessonAction` ofrece `Mark as studied` si está pendiente. `useMarkAsStudied` muestra el estado de envío, registra el estado estudiado tras la confirmación del servicio y expone el error si el marcado falla.                                                                                                                                                                                                             |
| Identificadores, carga y errores | Si falta `lessonId`, el detalle muestra el error con retorno a Galaxy. Una lección marcada con cuestionario sin `cuestionarioId` muestra `The quiz is currently unavailable.` y queda sin acción de inicio ni de marcado manual. Si a `QuizScreen` le falta cualquiera de los dos parámetros, muestra `This quiz is unavailable.` con retorno al detalle. Durante el inicio muestra carga y, ante un error, ofrece `Retry`. |
| Cuestionario → resultados        | `useQuiz` encadena inicio, respuestas y cierre mediante `inglesApi.js`. El cierre manual o por vencimiento usa el identificador del intento. `QuizScreen` reemplaza la ruta por `ENGLISH_ROUTES.QUIZ_RESULT` y conserva el resultado, las preguntas y los identificadores.                                                                                                                                                  |
| Resultados, retorno y reintento  | `QuizResultScreen` presenta el resultado y la retroalimentación. `Back to Galaxy` vuelve a `ENGLISH_ROUTES.TOPICS` mediante `popTo`. `Try Again` reemplaza resultados por una nueva entrada de cuestionario con los mismos identificadores.                                                                                                                                                                                 |
| Progreso                         | Al recuperar el foco, el detalle vuelve a consultar la lección y el historial. El detalle muestra el estado aprobado cuando el historial contiene una aprobación y Virtu devuelve `ESTUDIADO`. El mapa vuelve a consultar el catálogo al recuperar el foco y recalcula qué planetas están completados, disponibles o bloqueados.                                                                                            |

## Corrección

`useLesson.js` ahora trata una respuesta de detalle sin datos como `Lesson not found.`. Antes, el cargador podía resolver con éxito sin lección y el detalle podía mostrar un encabezado genérico y ofrecer `Mark as studied`. Se reutilizó el estado de error del detalle. El contrato de navegación y las operaciones de Virtu conservan su implementación existente.

## Verificaciones locales

- **Revisión de código.** Se siguieron las rutas, parámetros, componentes, hooks y servicios de la tabla. La lectura permite comprobar el contrato entre componentes, pero la navegación nativa y el comportamiento de Virtu requieren ejecución funcional.
- **Comprobación aislada del cargador.** Se ejecutaron ocho escenarios en Node.js con dependencias simuladas, sin conectarse a Virtu. Se comprobaron el identificador de lección ausente, el detalle sin datos, el error al cargar, la lección sin cuestionario, el cuestionario sin identificador, la aprobación previa, la reprobación y el fallo de historial.
- **Lint global.** `npm run lint` devolvió código 1 antes y después del cambio, con 5.999 errores y cero advertencias en ambas ejecuciones. Todos los diagnósticos correspondieron a `prettier/prettier` por retornos de carro. Git guarda LF y el checkout usa CRLF con `core.autocrlf=true`.
- **Lint con finales de línea del checkout.** Se repitió ESLint por su API con `endOfLine: auto` solo para esa ejecución. Revisó 104 archivos con cero errores y cero advertencias. Prettier también aceptó el archivo modificado con esa opción. La configuración versionada se conserva.
- **Integridad del cambio.** `git diff --check` se usó para detectar errores de espacio en el cambio. En la revisión técnica inicial el plan T34 conservaba el contenido del commit de partida. La ejecución posterior se registra en ese mismo plan.

## Ejecución reportada en Expo Go

La persona que ejecutó la prueba confirmó la navegación desde Frequency Adverbs a un cuestionario de cinco preguntas con temporizador de 300 segundos. Seleccionó y confirmó respuestas, observó retroalimentación correcta e incorrecta y completó el intento. La pantalla mostró 1/5 correctas, 20 %, nota oficial 2.2 y Answer Review. Los botones Try Again y Back to Galaxy estaban visibles. La nota se registra como valor mostrado por la app. Los grupos de evidencia reportados están en el [plan T34](plan-pruebas-sprint-2.md#ejecución-reportada-en-expo-go).

## Observaciones de la sesión

- Algunos candados se superponen con los títulos de los planetas. Registrar el dispositivo y los títulos afectados al adjuntar las capturas.
- Final review muestra Coming soon. La ruta sigue usando el componente provisional de repaso que el código identifica como T36.
- Frequency Adverbs figuraba completado en Galaxy antes del intento, mientras que el detalle mostraba Start Quiz. El mapa utiliza el estado del catálogo y el detalle consulta además el historial de aprobación. Queda por reproducir con la misma cuenta y comparar el estado del catálogo, el detalle y el historial para determinar la causa. Esta observación no verifica la actualización posterior al intento.

## Pruebas funcionales pendientes

Ejecutar en Expo Go y en el APK de T25 con cuentas y datos de Virtu autorizados. Usar los casos `SQ-S2-05` a `SQ-S2-21` que correspondan al flujo y a la regresión descritos en el [plan del Sprint 2](plan-pruebas-sprint-2.md). Para la corrección, comprobar en un entorno controlado que un detalle sin datos muestra `Lesson not found.` y el retorno al mapa, sin ofrecer ninguna acción de progreso.

Quedan por comprobar la correspondencia de las demás lecciones, el cierre por vencimiento, la ejecución efectiva de Try Again y Back to Galaxy, la recuperación de conexión, la actualización de historial y el desbloqueo. El cuestionario histórico 60001 y la ejecución en APK siguen pendientes. La validación local no inició intentos ni actualizó el progreso en Virtu.
