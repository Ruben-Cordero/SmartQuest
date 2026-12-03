# SmartQuest · Plan de pruebas del Sprint 2

## 1. Información general

**Proyecto:** SmartQuest. **Sprint:** 2. **Tarjeta:** T34. **Rama:** `feature/estrella`.

**Objetivo.** Verificar que el alumnado pueda consultar las unidades, abrir y resolver el cuestionario de la lección correcta, y ver sus resultados y progreso en Expo Go y en el APK de Android.

**Alcance.** Contenido de T31 y T32, integración de T33, recuperación ante fallos de red y regresión en las pantallas existentes que comparten sesión o navegación. T35 ejecutará la matriz.

| Entorno | Preparación |
|---|---|
| Expo Go | Iniciar el proyecto con `npm start` desde `feature/estrella` y abrirlo en un Android con Expo Go compatible. Registrar el commit, la versión de Expo Go y el dispositivo. |
| APK | Instalar y abrir el APK de T25 en Android. Registrar el nombre y versión del artefacto, el commit asociado y el dispositivo. |

Usar el mismo entorno autorizado de Virtu y estados iniciales equivalentes en ambos clientes. Registrar la versión de Android, la fecha y el responsable de la ejecución. Mantener los intentos de cada entorno separados mediante cuentas de prueba equivalentes o estados iniciales preparados por el equipo.

### Datos de prueba

- **D1. Catálogo aprobado.** Unidad 1 con sus cuatro cuestionarios y la relación lección–cuestionario. Unidad 2 con las tres o cuatro lecciones aprobadas y el orden esperado del catálogo. Disponer de los títulos, la teoría y los ejemplos autorizados que se usarán como referencia.
- **D2. Cuentas y progreso.** Cuenta de estudiante con acceso a las lecciones requeridas y otra cuenta o estado equivalente con una lección pendiente seguida de una bloqueada. Para la regresión, disponer de una cuenta docente con un curso autorizado y una cuenta de estudiante con acceso a Galaxy, Glossary y Profile.
- **D3. Intentos.** Cuestionario autorizado con preguntas, opciones y `tiempoLimiteSegundos` válido. Disponer de una referencia autorizada para obtener un aprobado y un reprobado, y de una lección inicialmente pendiente para cada comprobación de progreso. Comparar el tiempo, la calificación y la decisión de aprobación con los datos del intento y del resultado de Virtu.
- **D4. Casos especiales.** Lección pendiente sin cuestionario, lección accesible con `tieneCuestionario: true` y sin `cuestionarioId` en un entorno de pruebas autorizado, y acceso a un control de red para simular desconexiones. Si falta un dato, registrar el caso como bloqueado en T35.

La ejecución de intentos y el marcado de lecciones en T35 requieren cuentas y datos autorizados porque esas acciones actualizan el progreso en Virtu. La elaboración de este plan no ejecuta esas operaciones.

## 2. Casos de prueba

La columna **Tipo** identifica si el caso es funcional (F), de integración (I) o de regresión (R). Los pasos y resultados esperados se detallan en la matriz. Los textos de interfaz se mantienen en inglés para facilitar su identificación durante la ejecución.

## 3. Matriz de pruebas

En cada entorno aplicar las precondiciones generales y repetir los pasos de forma independiente. Cuando un caso tenga varias variantes, registrar un resultado y evidencia por variante antes de consolidarlo. Al ejecutar, anotar en la celda correspondiente el estado y la referencia a la evidencia.

| ID | Tarjeta | Tipo | Funcionalidad | Precondiciones | Pasos de ejecución | Resultado esperado | Expo Go | APK | Evidencia requerida |
|---|---|---|---|---|---|---|---|---|---|
| SQ-S2-01 | T31 | F | Visualización de la Unidad 1 | D1 y cuenta de estudiante | Iniciar sesión, abrir Galaxy y localizar la Unidad 1. | La galaxia se muestra con el título y los planetas del catálogo aprobado. | Aprobada (E1) | Pendiente | Captura del mapa y referencia al catálogo. |
| SQ-S2-02 | T31 | I | Disponibilidad de los cuatro cuestionarios | D1 y D2. Las cuatro lecciones son accesibles para la cuenta de prueba. | Abrir cada lección asociada, pulsar su acción de cuestionario y comprobar que carga la primera pregunta. Volver al mapa entre verificaciones. | Los cuatro cuestionarios se pueden iniciar. Cada uno carga preguntas y muestra el temporizador cuando el intento devuelve un límite válido. | Pendiente. Frequency Adverbs inici? (E3). | Pendiente | Una captura del detalle y otra del inicio por cada cuestionario. |
| SQ-S2-03 | T32 | F | Visualización de la Unidad 2 | D1 y cuenta de estudiante | Abrir Galaxy, localizar la Unidad 2 y contar sus planetas. | La Unidad 2 muestra exactamente las tres o cuatro lecciones aprobadas, según el catálogo autorizado. | Aprobada (E1) | Pendiente | Captura de la galaxia y referencia a la cantidad aprobada. |
| SQ-S2-04 | T31, T32 | I | Orden del catálogo | D1 con el orden de unidades y lecciones disponible | Recorrer Galaxy y comparar el orden de galaxias y planetas con los valores `orden` del catálogo. | Las unidades y las lecciones respetan su orden ascendente. Si hay empate en `orden`, se aplica el orden numérico de los identificadores. | Pendiente | Pendiente | Capturas del recorrido y referencia al orden de origen. |
| SQ-S2-05 | T32, T33 | F | Detalle de lección | D1 y una lección accesible de cada unidad | Abrir el detalle de ambas lecciones y revisar unidad, título, teoría y ejemplo disponible. | Cada detalle muestra los datos de la lección seleccionada, según el contenido aprobado. | Pendiente. Teor?a de ambas lecciones y ejemplo de Frequency Adverbs observados (E2). | Pendiente | Capturas de ambos detalles. |
| SQ-S2-06 | T33 | I | Navegación y correspondencia lección–cuestionario | D1 y acceso a lecciones con cuestionarios distintos | Desde el detalle, pulsar la acción de cuestionario. Comparar el cuestionario abierto con la asociación autorizada. Repetir con otra lección. | Cada acción abre la pantalla del cuestionario asociado a su lección. Las preguntas corresponden a esa asociación. | Pendiente. Navegaci?n comprobada en Frequency Adverbs (E3). | Pendiente | Capturas del detalle e inicio por lección, con referencia a la asociación verificada. |
| SQ-S2-07 | T33 | R | Lección sin cuestionario | D4 con lección pendiente y accesible | Abrir el detalle, pulsar `Mark as studied` y volver al mapa. Abrir otra vez la lección. | El detalle ofrece el marcado directo. Tras la confirmación del backend, muestra `Marked as studied` y el mapa refleja el estado estudiado. | Pendiente | Pendiente | Capturas antes y después del detalle y del mapa. |
| SQ-S2-08 | T33 | I | Identificador de cuestionario faltante | D4 con `tieneCuestionario: true` y sin `cuestionarioId` | Abrir el detalle de la lección y revisar las acciones disponibles. | Aparece `The quiz is currently unavailable.`. El detalle no ofrece iniciar el cuestionario ni marcarlo como estudiado por esa vía. | Pendiente | Pendiente | Captura del detalle y referencia al dato controlado, sin credenciales. |
| SQ-S2-09 | T33, T22 | I | Inicio de intento | D3 y acceso al detalle | Abrir el cuestionario y esperar la respuesta de inicio. | La carga termina con la primera pregunta, sus opciones, el indicador `Question 1 of …` y el temporizador calculado con el límite del intento. | Aprobada en Frequency Adverbs (E3) | Pendiente | Grabación desde el detalle hasta la primera pregunta. |
| SQ-S2-10 | T33, T22 | I | Selección y registro de respuesta | D3 y un intento activo | Verificar `Confirm` sin selección. Elegir y cambiar una opción antes de confirmar. Pulsar `Confirm`, intentar cambiar la opción y avanzar si hay otra pregunta. | `Confirm` se habilita al seleccionar. Se registra la opción confirmada, se muestra la retroalimentación y queda bloqueada la edición de esa respuesta. Al avanzar, la pregunta siguiente comienza sin selección. | Pendiente. Selecci?n, confirmaci?n y feedback observados (E3). | Pendiente | Grabación de la selección, confirmación y estado posterior. |
| SQ-S2-11 | T33, T22 | F | Temporizador y cierre por vencimiento | D3 con límite válido y conexión estable | Iniciar un intento, observar el contador y dejar vencer el plazo con una pregunta pendiente. | El contador desciende según el límite devuelto por Virtu. Al vencer, se impide responder y la app solicita finalizar el intento. Los resultados se abren al recibir el cierre. | Pendiente. Temporizador de 300 s observado (E3). | Pendiente | Grabación del contador y del cierre, con referencia al límite del intento. |
| SQ-S2-12 | T33, T22 | I | Finalización manual | D3 e intento con tiempo disponible | Confirmar las respuestas hasta la última pregunta y pulsar `Finish Quiz`. | El resultado del mismo intento reemplaza la pantalla de preguntas y se abre una sola vez. | Pendiente. Finalizaci?n y pantalla de resultados observadas (E4). | Pendiente | Grabación desde la última respuesta hasta resultados. |
| SQ-S2-13 | T33, T22 | I | Calificación y retroalimentación | D3 e intento finalizado con datos de resultado disponibles | Revisar aciertos, total, porcentaje, `Official grade` y `Answer Review`. Comparar con los datos del intento y la devolución de Virtu. | Los valores disponibles coinciden con el resultado recibido. La revisión muestra pregunta, opción elegida, respuesta correcta y explicación cuando esos datos están disponibles. | Pendiente. Nota y Answer Review visibles (E4). | Pendiente | Captura de resultados y muestra de la revisión con referencia al resultado devuelto. |
| SQ-S2-14 | T33, T22 | I | Aprobación y reprobación | D3 con estados iniciales equivalentes y lecciones pendientes | Completar un intento aprobado y otro reprobado. Revisar resultados y volver al detalle tras cada uno. | El mensaje `Quiz Passed` o `Quiz Failed` coincide con `aprobado`. Con historial de aprobación y estado `ESTUDIADO`, el detalle muestra `Lesson Completed` y `Retake Quiz`. Con un intento reprobado y sin aprobación previa, muestra `Try Again`. | Pendiente | Pendiente | Capturas de resultados y detalle para ambos desenlaces. |
| SQ-S2-15 | T33, T22 | I | Reintento de cuestionario | D3 y pantalla de resultados disponible | Pulsar `Try Again` desde resultados. En otra ejecución, volver al detalle y usar la acción de reintento disponible. | Se inicia otro intento del mismo cuestionario, desde la primera pregunta y sin la selección anterior, con el tiempo del nuevo intento. | Pendiente. Bot?n Try Again visible (E4). | Pendiente | Grabación del reinicio en ambas variantes. |
| SQ-S2-16 | T33 | I | Actualización del progreso | D2 y D3. Lección pendiente con cuestionario y siguiente lección bloqueada. | Registrar el mapa inicial. Reprobar el cuestionario, usar `Back to Galaxy` y revisar el mapa. Después aprobar y volver a revisarlo. | La reprobación de una lección pendiente conserva su estado. Cuando Virtu la devuelve como `ESTUDIADO` tras aprobar, el mapa la muestra completada y actualiza el conteo de la galaxia al recuperar el foco. | Pendiente | Pendiente | Tres capturas del mapa con el estado inicial, tras reprobar y tras aprobar. |
| SQ-S2-17 | T31, T32, T33 | R | Bloqueo y desbloqueo de planetas | D2 con primera lección pendiente y otra posterior bloqueada. Usar el límite entre unidades si los datos preparados lo permiten. | Intentar abrir la lección bloqueada. Completar la actual por la acción que corresponda, volver al mapa y abrir la siguiente. | El planeta bloqueado impide la navegación. Al refrescar el progreso, la primera lección que sigue pendiente pasa a ser la actual y permite abrir su detalle. | Pendiente | Pendiente | Grabación de la pulsación bloqueada y de la apertura tras actualizar el progreso. |
| SQ-S2-18 | T31, T32, T33 | R | Recuperación de catálogo y detalle | D4 y catálogo accesible con conexión | Abrir Galaxy sin red hasta ver el error, restaurar red y pulsar `Retry`. Repetir la pérdida de red al abrir un detalle, usar `Return to Galaxy`, reconectar y abrir el detalle otra vez. | Galaxy carga el catálogo tras reintentar. El detalle fallido permite regresar y se abre al repetir la navegación con conexión. | Pendiente | Pendiente | Grabación de los errores y de ambas recuperaciones. |
| SQ-S2-19 | T33, T22 | I | Recuperación al iniciar, responder y finalizar | D3 y D4. Para responder y finalizar manualmente, disponer de tiempo restante. | En ejecuciones independientes, cortar la red antes de iniciar, antes de confirmar una opción y antes del cierre. Restaurar red y usar `Retry` al iniciar, `Confirm` al responder o `Finish Quiz` para cierre manual. Si vence el plazo y falla el cierre, usar `Retry` en la pantalla de expiración. | La app muestra el error y permite recuperar la operación correspondiente. Si la respuesta ya se confirmó en el servidor, se puede continuar sin editarla. Tras vencer el plazo, el reintento corresponde al cierre y no a la respuesta. | Pendiente | Pendiente | Grabación por variante con el punto de desconexión y el resultado de la recuperación. |
| SQ-S2-20 | T33 | R | Navegación durante y después del intento | D3 e intento activo | Pulsar Atrás durante el intento y elegir `Stay`. Repetir y elegir `Leave`. En otro intento, completar el flujo y pulsar `Back to Galaxy`. | `Stay` conserva la pantalla del intento. `Leave` vuelve al detalle y abandona el intento en el dispositivo. `Back to Galaxy` vuelve al mapa desde resultados. | Pendiente. Bot?n Back to Galaxy visible (E4). | Pendiente | Grabación de las tres rutas. |
| SQ-S2-21 | T33 | R | Sesión, glosario y navegación por rol | D2 con cuentas de estudiante y docente y un término autorizado de búsqueda | Tras salir del flujo de lecciones, abrir Glossary, buscar el término, abrir Profile y cerrar sesión. Entrar como docente, abrir Dashboard y consultar un curso asignado. | El estudiante puede usar el glosario y el perfil. El cierre devuelve al inicio de sesión. El docente entra a su Dashboard y puede consultar el curso asignado. | Pendiente. Inicio de sesi?n como estudiante confirmado (E1). | Pendiente | Capturas por rol sin credenciales ni datos personales. |

### Ejecución reportada en Expo Go

La persona que ejecutó las pruebas confirmó que dispone de capturas. Las referencias E1–E4 identifican los grupos de capturas reportados. Los archivos de imagen, la versión de Android, la versión de Expo Go y la revisión exacta de la sesión quedan por adjuntar o registrar.

| Referencia | Resultado confirmado por la persona que ejecutó la prueba |
|---|---|
| E1 | Inicio de sesión como estudiante y dos galaxias con cuatro planetas cada una, incluida la nueva Unidad 2. |
| E2 | Teoría de Present Continuous y teoría y ejemplo de Frequency Adverbs. |
| E3 | Navegación desde Frequency Adverbs a su cuestionario de cinco preguntas, temporizador de 300 segundos, selección y confirmación, y retroalimentación de respuestas correctas e incorrectas. |
| E4 | Finalización del intento y resultados visibles con 1/5 correctas, 20 % y nota oficial 2.2. Se mostraron Answer Review, Try Again y Back to Galaxy. |

Las observaciones parciales permanecen pendientes en la matriz hasta completar los pasos y variantes requeridos. La ejecución en APK de T25 y la revisión del cuestionario histórico 60001 siguen pendientes. Las observaciones de interfaz y progreso están en la [validación T33](validacion-t33.md#observaciones-de-la-sesión).

## 4. Criterios de aceptación

- **Pendiente.** El caso aún no se ejecutó o quedan pasos, variantes o evidencias por completar en ese entorno.
- **Aprobada.** Se ejecutaron los pasos y variantes en el entorno identificado, se obtuvo todo el resultado esperado y quedó evidencia verificable.
- **Fallida.** Con las precondiciones satisfechas, al menos un resultado difiere de lo esperado. Registrar qué variante falló y vincular el defecto al caso.
- **Bloqueada.** Falta una precondición para ejecutar o verificar el caso, por ejemplo el APK, el contenido autorizado o una cuenta con el progreso requerido. Registrar la causa y qué se necesita para desbloquearlo. Un fallo observado durante una simulación de red prevista se evalúa contra el resultado esperado del caso.

### Cierre de la ejecución

T35 puede cerrar la ejecución cuando todas las celdas de ambos entornos tengan un estado distinto de `Pendiente`, con evidencia de las ejecuciones y causas de bloqueo documentadas. Para aceptar el alcance como verificado, los casos deben quedar aprobados en ambos entornos. Si persisten fallas o bloqueos, el cierre debe indicar las funcionalidades sin validar y el responsable del seguimiento. Volver a ejecutar los casos corregidos y su regresión relacionada, conservando la evidencia anterior.

### Registro de defectos

Crear una incidencia en el canal del equipo con un título reproducible, ID del caso y tarjeta vinculada. Incluir entorno, commit o versión del APK, dispositivo, estado inicial autorizado, pasos, resultado esperado y obtenido, frecuencia, impacto y evidencia. Omitir tokens, contraseñas y datos personales. Vincular la incidencia en la matriz e incorporar el estado y la evidencia de la nueva ejecución tras la corrección.

## 5. Dependencias y riesgos

| Tarjeta | Dependencia | Riesgo para la ejecución |
|---|---|---|
| T31 | Permiso de la docente y cuatro cuestionarios publicados y asociados en Virtu. | Sin acceso a la correspondencia autorizada, quedan bloqueadas la verificación de disponibilidad y la correspondencia de los cuestionarios afectados. |
| T32 | Permiso de la docente y Unidad 2 publicada en Virtu con las tres o cuatro lecciones aprobadas. | Una unidad vacía queda fuera del mapa. Para verificar cantidad y orden se necesita el catálogo aprobado. |
| T33 | Confirmación de T22 y validación de la integración con el contrato de Virtu. | Los casos de integración requieren identificadores y datos de intento consistentes. El caso de identificador faltante requiere datos controlados. |
| T35 | Plan T34 y APK instalable generado en T25, con una revisión identificable. | Sin el APK, los casos correspondientes quedan bloqueados. Si la revisión o el entorno difieren entre clientes, registrar la diferencia antes de comparar resultados. |

Los intentos o el progreso previo pueden alterar estados de bloqueo, botones y resultados esperados. Registrar el estado inicial antes de cada flujo. Si Virtu tarda en responder, distinguir la espera inicial del backend de las desconexiones provocadas para probar la recuperación.
