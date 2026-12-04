# SmartQuest · Registro de la carga T31 y T32

## Avances confirmados

El usuario confirmó en Swagger la creación de la Unidad 2 (`120001`) y verificó sus cuatro lecciones mediante `GET /contenidos/ingles`.

| Orden | Lección de Unidad 2                    | ID de lección |
| ----- | -------------------------------------- | ------------- |
| 1     | Present Continuous                     | 150001        |
| 2     | Future with Going To                   | 150002        |
| 3     | Future with Will                       | 150003        |
| 4     | Comparative and Superlative Adjectives | 150004        |

| Lección de Unidad 1         | ID de lección | ID de cuestionario | Estado de las preguntas                                                                                                     |
| --------------------------- | ------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Present Simple and Habits   | 5             | 60001              | Inventario pendiente de verificar. Fuera de la carga automatizada.                                                          |
| Frequency Adverbs           | 60001         | 150001             | Órdenes 1–5, IDs 150001–150005. El orden 1 fue confirmado manualmente por el usuario. Los órdenes 2–5 devolvieron HTTP 201. |
| Past Simple Regular Verbs   | 60002         | 150002             | Órdenes 1–5, IDs 150006–150010. Los cinco POST devolvieron HTTP 201.                                                        |
| Irregular Verbs in the Past | 60003         | 150003             | Órdenes 1–5, IDs 150011–150015. Los cinco POST devolvieron HTTP 201.                                                        |

Los IDs confirmados están en [identificadores-virtu.json](contenidos-sprint-2/identificadores-virtu.json). Las cuatro plantillas de lección contienen `unidadId: 120001`. Los cuerpos de creación de unidad, lecciones y cuestionarios se conservan como referencia. Los IDs pertenecen a recursos distintos aunque coincidan numéricamente.

## Resultado del lote y verificación local

El registro local conserva el primer intento HTTP 403 de `150001`, orden `2`, y la confirmación manual de ausencia. El lote posterior registró 14 respuestas HTTP 201 entre `18:05:31Z` y `18:05:51Z` del 3 de diciembre de 2026. El orden 2 quedó creado con ID `150002`. Se comprobó que cada éxito corresponde a un único par cuestionario–orden y a un archivo JSON con ese orden, cuatro opciones, una respuesta correcta y explicaciones. Se incorporaron los 14 IDs al inventario local, junto con el ID del alta manual reportada. El registro no contiene los cuerpos enviados ni recibidos, por lo que la comparación del texto persistido requiere una lectura de Virtu.

## Pendiente de T31 · Cuestionario histórico 60001

En Swagger, autenticarse con el rol autorizado y buscar una operación **GET** cuya descripción y esquema devuelvan las preguntas del cuestionario con su orden. Usar `60001` como ID del cuestionario y comparar los enunciados y órdenes existentes con los cinco borradores de Present Simple and Habits. Si Swagger no documenta una lectura de catálogo de preguntas, solicitar a Marvin o a la docente una exportación o un listado de solo lectura. El cliente de SmartQuest solo documenta el GET de historial para cuestionarios, que consulta intentos. `POST /cuestionarios/{id}/iniciar` abre un intento y queda fuera de esta revisión de solo lectura.

## Preparación de T35

Repetir el recorrido del [plan T34](plan-pruebas-sprint-2.md) en Expo Go y con el APK de T25. Registrar la revisión de cada cliente, versión de Android, versión de Expo Go o nombre del APK, cuenta de prueba y estado inicial de progreso. Usar estados iniciales equivalentes para comparar aprobación, reprobación y desbloqueo. Iniciar cuestionarios y marcar lecciones requieren una cuenta autorizada para generar intentos y progreso.

- **Catálogo y navegación:** `SQ-S2-01`, `03`, `04` y `05` se pueden recorrer en Galaxy. Comparar la Unidad 2 con los cuatro títulos de la tabla. Para `SQ-S2-02`, `06` y `09`, abrir las lecciones accesibles e iniciar el cuestionario con autorización. Validar la correspondencia completa de Present Simple and Habits al disponer del inventario histórico.
- **Intentos y progreso:** ejecutar `SQ-S2-07`, `10` a `17`, `19` y `20` con los estados previstos en T34. Para `SQ-S2-08` se requiere una lección controlada con `tieneCuestionario: true` y sin ID. Ejecutar `SQ-S2-18` con la app ya cargada y `SQ-S2-21` con las cuentas y el curso del plan.
- **APK:** preparar el artefacto de T25 con su revisión identificada. Hasta disponer de él queda pendiente la ejecución en APK. El alta confirmada por Virtu no acredita ningún caso funcional. Las columnas de T34 conservan sus resultados pendientes hasta recibir confirmación y evidencia.

## Procedimiento archivado · Ejecución en PowerShell

Desde la raíz de SmartQuest, ejecutar la vista previa.

```powershell
node .\scripts\cargar-preguntas-t31.mjs --vista-previa
```

1. Verificar en Swagger o con un inventario administrativo autorizado que cada orden pendiente esté libre. No se ha confirmado una ruta de lectura de preguntas que permita automatizar la comprobación. `GET /contenidos/ingles` permite verificar los vínculos del catálogo, pero por sí solo no confirma la disponibilidad de los órdenes. Si alguno está ocupado o no se puede verificar, detener la carga.
2. Confirmar la aprobación del contenido académico y ejecutar el script.

   ```powershell
   node .\scripts\cargar-preguntas-t31.mjs
   ```

3. Escribir `ORDENES LIBRES` para confirmar el inventario y `CARGAR 14` para autorizar la primera carga. Si el registro ya contiene éxitos, el script indicará el número restante. Pegar el token Bearer de Swagger cuando se solicite. La entrada está oculta y el token se usa solo en memoria.
4. Las peticiones se envían de una en una a `POST /admin/cuestionarios/{id}/preguntas`. El registro local `docs/contenidos-sprint-2/carga-preguntas-t31.log`, ignorado por Git, guarda ID de cuestionario, orden, fecha, estado, código HTTP e ID de pregunta cuando se reconoce en la respuesta. El script se detiene ante errores o si una respuesta exitosa carece de un ID reconocible.
5. Si el registro contiene un envío sin conciliar, conservarlo y verificar en Swagger si la pregunta quedó creada. Resolver ese resultado antes de preparar una nueva carga. Las ejecuciones posteriores omiten los éxitos con ID ya registrados.
6. Verificar en Swagger el contenido y los órdenes definitivos. Incorporar al PR conjunto el resumen de las operaciones efectivamente confirmadas.

## Procedimiento archivado · Conciliación de Frequency Adverbs, orden 2

El registro local conserva el intento del 3 de diciembre de 2026 con HTTP `403` y sin ID de pregunta. La causa del rechazo sigue sin confirmar.

En Swagger, volver a autenticarse con la cuenta autorizada y consultar las preguntas del cuestionario `150001` mediante una lectura administrativa que incluya su orden, o pedir ese inventario al responsable de Virtu. Comparar el orden `2` y el enunciado de `pregunta-02.json`. Si el orden está ocupado, la pregunta ya existe en otro orden o el inventario no permite confirmarlo, mantener el bloqueo. Si se confirma su ausencia y el orden está libre, ejecutar desde la raíz del repositorio:

```powershell
node .\scripts\cargar-preguntas-t31.mjs --conciliar-ausencia 150001 2
node .\scripts\cargar-preguntas-t31.mjs --vista-previa
node .\scripts\cargar-preguntas-t31.mjs
```

En el primer comando escribir `AUSENTE 150001/2`. El script agrega la conciliación al registro sin borrar el `403` y sin acceder a Virtu. Después de revisar la vista previa, mantener las confirmaciones `ORDENES LIBRES` y `CARGAR 14` para la carga. Pegar un único JWT de Swagger, con o sin el prefijo `Bearer`. La validación local comprueba el formato y detecta pegados dobles, pero los permisos los comprueba Virtu.

La conciliación y la carga del lote ya se realizaron. Estas instrucciones se conservan como referencia del procedimiento. Codex no volvió a ejecutar los POST ni registró resultados funcionales en Expo Go o APK.
