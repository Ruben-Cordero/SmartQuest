# SmartQuest

App móvil para aprender inglés de nivel intermedio.

Guía principal del proyecto: qué es SmartQuest, cómo levantarlo y cómo trabajamos. Si nunca usaste React Native, sigue la [sección 4](#4-cómo-levantar-el-proyecto-paso-a-paso) paso a paso.

## Índice

1. [Sobre SmartQuest](#1-sobre-smartquest)
2. [Stack tecnológico y advertencias](#2-stack-tecnológico-y-advertencias)
3. [Requisitos previos](#3-requisitos-previos)
4. [Cómo levantar el proyecto (paso a paso)](#4-cómo-levantar-el-proyecto-paso-a-paso)
5. [Solución de problemas comunes](#5-solución-de-problemas-comunes)
6. [Estructura del proyecto](#6-estructura-del-proyecto)
7. [Flujo de trabajo con Git](#7-flujo-de-trabajo-con-git)
8. [Scripts disponibles](#8-scripts-disponibles)
9. [Instalar el APK de prueba](#9-instalar-el-apk-de-prueba-t40)
10. [Equipo](#10-equipo)

## 1. Sobre SmartQuest

SmartQuest es una app móvil para que estudiantes de secundaria practiquen inglés de nivel intermedio.

Los estudiantes avanzan por unidades y lecciones, resuelven cuestionarios, consultan un glosario con pronunciación por voz del dispositivo y siguen su progreso.

Tiene dos roles: **estudiante** y **docente**. El docente cuenta con un panel para ver el avance de sus estudiantes.

### Cambios en 0.2.0 (Sprint 2)

- Cuestionarios oficiales por lección con temporizador, corrección, resultados y progreso registrado en Virtu.
- Mapa de galaxias con contenido de dos unidades, glosario ampliado y panel docente con avance por curso y detalle por estudiante.
- **Review Theory** y evaluación local de práctica para la Unidad 1.
- Pronunciación directa mediante TTS y copias offline del mapa, las lecciones visitadas y el glosario, separadas por sesión.

## 2. Stack tecnológico y advertencias

| Tecnología | Versión en el proyecto | Por qué |
|---|---|---|
| React Native con Expo | Expo SDK 58 (`expo ~58.1.0`), React Native 0.88.1 | Permite probar en el celular con Expo Go, sin instalar Android Studio ni Xcode. |
| JavaScript | — | Lo exige el ERS; por eso no se usa TypeScript. |
| npm | — | Un solo gestor de paquetes evita diferencias de versiones. |
| React Navigation | `@react-navigation/native ^7.5.1`, `@react-navigation/native-stack ^7.21.0` | Es la navegación elegida para el proyecto, en lugar de expo-router. |
| Bottom Tabs | `@react-navigation/bottom-tabs ^7.22.0` | Barra de navegación inferior de la app autenticada. |
| Íconos | `@expo/vector-icons ^15.0.2` | Íconos de la barra inferior y de las pantallas (Ionicons). |
| Fuentes | `expo-font ~58.0.12`, `@expo-google-fonts/space-grotesk` y `@expo-google-fonts/inter` | Space Grotesk (títulos) e Inter (texto). |
| Splash | `expo-splash-screen ~58.0.15` | Mantiene el splash visible hasta que cargan las fuentes. |
| Pronunciación | `expo-speech ~58.0.4` | Lee directamente las palabras con la voz del dispositivo (`en-US`, velocidad `0.85`, tono `1`). |
| Gráficos | `react-native-svg 15.16.0` | Fondo de estrellas y nebulosas, planetas y caminos del mapa. |
| Animaciones | `react-native-reanimated 4.7.1` y `react-native-worklets` | Pulso del planeta actual, nave y esqueletos de carga, en el hilo de UI. Expo configura el plugin de babel solo. |
| axios | `^1.21.0` | Centraliza las llamadas a la API. |
| AsyncStorage | `@react-native-async-storage/async-storage 2.2.0` | Guarda en el celular datos locales que no son sensibles. |
| expo-secure-store | `~58.0.3` | Guarda de forma cifrada datos sensibles, como el token de sesión. |
| ESLint + Prettier | `eslint ^9.39.5`, `prettier ^3.9.10` | Detectan errores y mantienen el mismo formato de código. |

> [!WARNING]
> - **No instales expo-router.** La navegación se hace con React Navigation.
> - **No uses TypeScript.** Todo el código va en `.js` o `.jsx`.
> - **No uses yarn ni pnpm.** Solo npm.
> - **No instales librerías con `npm install <paquete>`.** Usa `npx expo install <paquete>` para mantener versiones compatibles con el SDK. (`npm install` sin nombre de paquete sí es correcto: instala lo que el proyecto ya tiene definido).
> - **Consulta con el equipo antes de agregar una dependencia nueva.**

## 3. Requisitos previos

| Herramienta | Detalle | Cómo verificar |
|---|---|---|
| [Node.js](https://nodejs.org/) LTS | El proyecto admite `^22.13.0`, `^24.3.0` o `26` en adelante. Incluye npm. | `node -v` |
| [Git](https://git-scm.com/) | Para clonar y subir cambios. | `git --version` |
| [VS Code](https://code.visualstudio.com/) | Con las extensiones recomendadas **ESLint** (`dbaeumer.vscode-eslint`) y **Prettier** (`esbenp.prettier-vscode`). | `code --version` |
| Expo Go en el celular | [Android 12 o superior](https://play.google.com/store/apps/details?id=host.exp.exponent) o [iPhone](https://apps.apple.com/app/expo-go/id982107779). | Abre la app en el celular. |
| Cuenta en [expo.dev](https://expo.dev/signup) | Es gratuita y se usa en la computadora y en el celular. | `npx expo whoami` (dentro del proyecto) |

## 4. Cómo levantar el proyecto (paso a paso)

Los comandos son iguales en Windows, Mac y Linux.

**1. Clona el repositorio y entra a la carpeta:**

```bash
git clone https://github.com/Ruben-Cordero/SmartQuest.git
```

```bash
cd SmartQuest
```

**2. Cámbiate a la rama de integración:**

```bash
git checkout main
```

**3. Instala las dependencias:**

```bash
npm ci
```

**4. Inicia sesión en Expo en la computadora:**

```bash
npx expo login
```

Inicia sesión también en la app Expo Go del celular, **con la misma cuenta**. Si no lo haces, aparece el error `You need to be signed in to Expo Go and Expo CLI`.

**5. Inicia el servidor de desarrollo:**

```bash
npm start
```

Deja esa terminal abierta mientras trabajas. Aparecerá un código QR.

**6. Escanea el código QR:**

- **Android:** desde la app Expo Go.
- **iPhone:** con la cámara del celular.

**7. Comprueba el resultado.** Si todo salió bien, verás la pantalla de inicio de sesión de SmartQuest en el celular.

**8. Recarga la app cuando la necesites.** Tienes dos formas:

- Sacude el celular y elige **Reload**.
- Presiona la tecla `r` en la terminal donde corre el servidor.

### API y usuarios de prueba

La app usa la API central de Virtu: `https://backend-virtu.onrender.com/api` (documentación interactiva en [`/api/docs`](https://backend-virtu.onrender.com/api/docs/)). La configuración está en `src/config/apiConfig.js`:

- `API_BASE_URL`: URL de la API.
- `APP_SLUG = 'ingles'`: slug de la materia, usado en `GET /contenidos/{slug}` y `GET /glosarios/{materia}`.
- `USE_MOCK = false`: el login llama a la API real. Con `true` usa datos simulados sin conexión y muestra los botones **Enter as student** y **Enter as teacher**.

Cuentas de prueba de la API:

| Rol | Usuario | Contraseña |
|---|---|---|
| Estudiante | `alumno1` | `Estudiante123!` |
| Docente | `profesor1` | `Docente123!` |

## 5. Solución de problemas comunes

| Problema | Solución |
|---|---|
| `Local Network Access Needed` en iPhone | Da permiso a Expo Go en **Ajustes > Privacidad y seguridad > Red local**. |
| El celular no encuentra el servidor | Conecta el celular y la computadora a la misma red Wi-Fi. Si no funciona (por ejemplo, con el Wi-Fi de la universidad), usa `npx expo start --tunnel`. |
| `You need to be signed in to Expo Go and Expo CLI` | Ejecuta `npx expo login` e inicia sesión en Expo Go con la misma cuenta. |
| `localhost` no funciona desde el celular | En `src/config/apiConfig.js` usa la IP local de la compu (por ejemplo, `http://192.168.1.20:3000`) o la URL de producción. En el celular, `localhost` apunta al propio celular, no a tu computadora. |
| El primer login tarda mucho (hasta ~1 minuto) | Es normal: el servidor gratuito de Render se "duerme" si nadie lo usa y tarda en despertar. Espera con el indicador de carga; las siguientes peticiones son rápidas. |
| Puerto 8081 ocupado | Cierra el otro servidor de Expo, o responde que sí cuando la terminal pregunte si quieres usar otro puerto. |
| Errores raros después de un `git pull` | Ejecuta `npm install` de nuevo. Si persisten, limpia la caché con `npx expo start -c`. |
| Expo Go dice que la versión del SDK no es compatible | Actualiza Expo Go desde la tienda de tu celular. |
| Mensaje `Using src/app as the root directory for Expo Router` | Es solo informativo: ignóralo. Expo lo muestra porque existe la carpeta `src/app`, pero el proyecto no usa expo-router. |
| Windows: PowerShell no deja ejecutar `npx` o `npm` (scripts deshabilitados) | Usa la terminal **Símbolo del sistema (cmd)**, o ejecuta una vez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` en PowerShell. |

## 6. Estructura del proyecto

El punto de entrada es `index.js`, que carga `App.js`, y este renderiza `src/app/App.jsx`. El código del proyecto va dentro de `src/`:

```text
src/
├── app/                         # Arranque de la app
│   ├── App.jsx                  # Carga las fuentes con el splash visible y luego monta AppContent
│   ├── AppContent.jsx           # Proveedores globales: zona segura, sesión (AuthProvider) y navegación
│   └── fonts.js                 # Archivos de fuente por familia (para useFonts)
├── config/                      # Configuración compartida
│   ├── apiConfig.js             # URL de la API, APP_SLUG, USE_MOCK y timeout
│   ├── roles.js                 # ROLES y ROL_LABELS
│   └── theme.js                 # Tema espacial: paleta, fuentes, tipografía, espaciados y medidas
├── navigation/                  # Navegación global
│   ├── RootNavigator.jsx        # Con sesión → AppNavigator; sin sesión → AuthNavigator
│   ├── AppNavigator.jsx         # Valida el rol y monta MainTabNavigator
│   ├── AuthNavigator.jsx        # Pantalla de login
│   ├── MainTabNavigator.jsx     # Barra inferior. Estudiante: Galaxy · Glossary · Profile. Docente: Dashboard · Profile
│   ├── tabRoutes.js             # Nombres de las pestañas (MAIN_TABS)
│   ├── screenOptions.js         # Estilo común de las cabeceras
│   └── navigationTheme.js       # Colores base de React Navigation
├── features/                    # Una carpeta por funcionalidad; cada una expone lo público en su index.js
│   ├── auth/                    # Sesión: AuthContext (useAuth), LoginScreen, authService (+ mock y mensajes)
│   ├── profile/                 # ProfileScreen
│   ├── teacher-dashboard/       # Panel docente (pestaña Dashboard): TeacherNavigator con cursos →
│   │                            #   estudiantes (avance) → detalle por lección (aciertos y errores)
│   ├── lessons/                 # Módulo de Inglés: mapa de galaxias, lección, glosario (ver más abajo)
│   ├── quiz/                    # Cuestionarios oficiales y resultados
│   ├── vocabulary/              # Vocabulario (reservado)
│   └── progress/                # Progreso del estudiante (reservado)
└── shared/                      # Código común a varias funcionalidades
    ├── cache/
    │   └── queryCache.js        # Caché única de datos de la API: memoria + teléfono, por sesión
    ├── components/
    │   ├── ErrorState.jsx       # Mensaje de error + botón "Retry"
    │   ├── UpdatedAgo.jsx       # "Updating…" / "Updated 5 min ago" sobre datos guardados
    │   ├── LoadingState.jsx     # Indicador de carga con mensaje (dentro de una pantalla)
    │   ├── LoadingView.jsx      # Pantalla de carga completa
    │   └── space/               # Tema espacial: SpaceBackground, Planet, Astronaut, SpaceCard, LightCard,
    │                            # SpaceButton, ScreenTitle, MessageBubble, ProgressBar y Avatar (index.js)
    ├── hooks/
    │   ├── useAsyncResource.js  # Carga de datos con estados loading / success / error y retry()
    │   └── useCachedResource.js # Igual, pero muestra la copia guardada y actualiza en segundo plano
    ├── services/
    │   ├── apiClient.js         # Cliente axios central: token, pedir() y errores con su código HTTP
    │   └── apiMessages.js       # Traduce al inglés los mensajes de la API (vienen en español)
    └── styles/
        └── layout.js            # screenContent: contenedor estándar de pantalla
```

### Reglas de arquitectura

- **Por funcionalidad:** cada pantalla vive en `src/features/<funcionalidad>/` junto a sus componentes y servicios. Desde fuera solo se importan dos entradas públicas:
  - `index.js`: todo lo público, incluidas pantallas y navegadores (por ejemplo, `import { useAuth } from '../features/auth'`).
  - `api.js` (si existe): lo público **sin pantallas** (rutas, servicios, claves de caché). Se usa cuando cargar las pantallas formaría un ciclo. Por ejemplo, el quiz usa `lessons/api` porque sus pantallas viven dentro del navegador de Inglés.
- **La regla se revisa sola:** `npm run lint` falla (`import/no-restricted-paths`) si un archivo importa el interior de otra funcionalidad, o si `shared/` o `config/` importan una funcionalidad. Las zonas se generan desde las carpetas de `src/features` (ver `eslint.config.js`).
- **Capas:** las pantallas no llaman a `axios` ni a `fetch`; usan los servicios de su funcionalidad (`inglesApi.js`, `authService.js`), que usan `apiClient.js`. La lógica pura (cálculos, adaptar datos de la API) va en `services/` sin React, para poder probarla.
- **Pantallas delgadas:** una pantalla solo arma componentes. La lógica con estado va en `hooks/` y la API o los cálculos en `services/`. Los componentes de una pantalla se agrupan en una subcarpeta de `components/` (por ejemplo `components/lesson/`). Ejemplos: `useUnitPractice` (estado de la práctica de unidad) y `useQuizNavigation` (confirmación al salir del quiz y paso a resultados).
- **Sin duplicar:** para cargar datos usa `useCachedResource` si los datos se pueden mostrar guardados, o `useAsyncResource` si siempre deben ser nuevos (por ejemplo, un intento de cuestionario) (ver "Rendimiento y caché"); para carga y error, `LoadingState` y `ErrorState`; para el contenedor de pantalla, `screenContent`; para la UI, los componentes de `shared/components/space`.
- **Sin valores sueltos:** colores, tamaños y espacios salen siempre de `src/config/theme.js` (los dibujos SVG pueden tener su propia paleta).
- **`shared/`** solo contiene lo que usan dos o más funcionalidades.

### Idioma de la app

- **Todo el texto que ve el usuario va en inglés** (botones, títulos, pestañas, mensajes de error y etiquetas de accesibilidad): es una app para aprender inglés.
- Los comentarios del código y la documentación del equipo siguen en español.

### Estilo visual (tema espacial)

La app es un universo: cada **unidad** es una **galaxia** y cada **lección** un **planeta**.

- Todo sale de `src/config/theme.js`. No escribas colores, fuentes ni tamaños a mano.
- Fuentes: `fonts.display` / `fonts.heading` (Space Grotesk) para títulos, botones y pestañas; `fonts.body`, `fonts.bodyMedium` y `fonts.bodyBold` (Inter) para el texto de lectura (mínimo 16). Con fuentes personalizadas no uses `fontWeight`: usa la familia correspondiente.
- Colores: fondo oscuro (`colors.background`), tarjetas (`colors.surface`), dorado (`colors.primary`) para estrellas y la acción principal, verde energía (`colors.energy`) para aciertos y progreso. `colors.danger` es **solo** para errores, respuestas incorrectas o salir.
- El contenido de lectura de las lecciones va en una tarjeta **clara**: `LightCard` con texto `colors.onLessonCard`.
- Usa los componentes de `src/shared/components/space` (`SpaceBackground`, `Planet`, `Astronaut`, `SpaceCard`, `LightCard`, `SpaceButton`, `ScreenTitle`, `MessageBubble`, `ProgressBar`, `Avatar`).
- Animaciones con `react-native-reanimated` y respetando "reducir movimiento" (`useReducedMotion()` o `.reduceMotion(ReduceMotion.System)`).
- Botones y planetas tocables de al menos 48 px y con `accessibilityLabel`.
- XP, rachas, ranking y nivel del usuario **no se muestran**: la API todavía no los tiene (no se inventan).

### Estructura del módulo de Inglés

El módulo vive en `src/features/lessons/` (las guías antiguas dicen `src/modules/ingles/`: es la misma cosa). Todos los archivos ya existen y están conectados; al integrar, cada uno solo edita el suyo, sin crear archivos nuevos ni cambiar importaciones.

```text
src/features/lessons/
├── screens/                       # Pantallas: solo arman piezas (sin lógica de datos)
│   ├── GalaxyMapScreen.jsx        # Rubén (T06–T08, T16) · mapa de galaxias y planetas
│   ├── LessonDetailScreen.jsx     # Estrella (T09–T11) · detalle de la lección (route.params.lessonId)
│   ├── GlossaryScreen.jsx         # Liam (T14, T15, T20) · glosario (pestaña Glossary)
│   └── UnitReviewScreen.jsx       # Liam (T36) · repaso final de la galaxia (route.params.unidadId)
├── components/
│   ├── galaxy/                    # Rubén · GalaxyHeader, GalaxySection, GalaxyCard, PlanetPath,
│   │                              #   SpaceShip, BlackHole y MapSkeleton
│   ├── lesson/                    # Estrella · LessonHeader, LessonSectionCard (teoría) y LessonAction
│   ├── glossary/                  # Liam · TermCard y GlossarySearchBar
│   ├── review/                    # Liam (T36) · ReviewLessonCard (teoría y ejemplos de una lección)
│   ├── LessonExample.jsx          # Liam (T12) · ejemplos de la lección (lo usa LessonDetailScreen)
│   └── PronunciationButton.jsx    # Liam (T20, T37) · síntesis de voz directa (expo-speech)
├── hooks/                         # Lógica con estado de React
│   ├── useCenterOnCurrentPlanet.js  # Rubén · centra el mapa en el planeta actual
│   ├── useLesson.js               # Estrella · carga la lección (GET /lecciones/:id)
│   ├── useMarkAsStudied.js        # Estrella · marca la lección como estudiada
│   ├── useGlossarySearch.js       # Liam · búsqueda con espera de 400 ms
│   └── useUnitReview.js           # Liam (T36) · carga unidad, lecciones y glosario del repaso
├── services/                      # API y lógica pura (sin React, se puede probar sola)
│   ├── inglesApi.js               # Marvin (T03) · ÚNICO servicio de la API del módulo
│   ├── lessons.js                 # Rubén · normalizeUnits(): adapta la respuesta de /contenidos
│   ├── galaxy.js                  # Rubén · buildGalaxies(), galaxyName() y geometría del camino
│   └── review.js                  # Liam (T36) · palabrasClaveDeUnidad(): términos del glosario en la unidad
├── navigation/
│   ├── EnglishNavigator.jsx       # Rubén · stack mapa de galaxias → detalle del planeta
│   └── routes.js                  # Rubén · ENGLISH_ROUTES (TOPICS, LESSON_DETAIL, QUIZ, QUIZ_RESULT, UNIT_REVIEW, UNIT_PRACTICE)
└── index.js                       # Rubén · exporta EnglishNavigator, ENGLISH_ROUTES, GalaxyMapScreen y GlossaryScreen
```

La tab bar (`src/navigation/MainTabNavigator.jsx`, de Rubén) monta `EnglishNavigator` en la pestaña **Galaxy** y `GlossaryScreen` en la pestaña **Glossary**.

Funciones de `inglesApi.js` (todas usan el cliente central con token, devuelven `data` y lanzan un `Error` con el `message` de la API):

| Función | Endpoint |
|---|---|
| `getContenidoIngles()` | `GET /contenidos/ingles` |
| `getLeccion(id)` | `GET /lecciones/:id` |
| `marcarEstudiado(id)` | `POST /lecciones/:id/marcar-estudiado` |
| `buscarGlosario(q)` | `GET /glosarios/ingles` (con `?q=` solo si hay texto) |

> **Regla:** cada uno edita solo sus archivos. Si necesitas una llamada nueva a la API, pídesela a Marvin para que la agregue en `inglesApi.js`.

### Final Review

El agujero negro se activa cuando todas las lecciones de la galaxia están en estado `ESTUDIADO`. **Review Theory** muestra la teoría, los ejemplos y las palabras clave del glosario que aparecen en las lecciones.

**Start Final Review** abre una práctica local de 10 preguntas para **Unit 1: Everyday Life and Routines**. Cubre las cuatro lecciones, mezcla las preguntas en cada intento y muestra explicaciones, aciertos y revisión de respuestas. Se aprueba con 80 %. El resultado se mantiene en la sesión de práctica y queda fuera de la nota oficial y del progreso de Virtu. Las unidades sin banco local muestran un aviso de indisponibilidad.

### Modo sin conexión (T39)

- Inicia sesión con internet y abre el mapa, las lecciones y el glosario completo. La app guarda el mapa con el último progreso recibido, cada lección visitada y la lista completa del glosario. Si Virtu no responde, la app puede mostrar esas copias. Los errores HTTP de autorización se muestran directamente.
- Las búsquedas del glosario se hacen en la API cuando está disponible. Sin conexión se filtra la lista completa guardada. Los resultados de una búsqueda no reemplazan esa lista.
- La disponibilidad del TTS sin internet depende de las voces instaladas en el dispositivo.
- La práctica de Unit 1 funciona sin internet si el mapa guardado permite abrir el repaso de la unidad. **Review Theory** necesita las lecciones guardadas de la unidad. Las lecciones aún no visitadas requieren conexión.
- El cuestionario oficial, su historial, **Mark as studied**, el panel docente y el primer inicio de sesión requieren internet. Las escrituras no se simulan ni se ponen en cola.
- Al abrir la app con una sesión guardada se entra al instante con el perfil guardado para ese token, y la sesión se confirma en segundo plano. Si Virtu no responde o devuelve un fallo temporal, se mantiene el perfil guardado. Un `401` al validar el token cierra la sesión automáticamente. El aviso **Offline · showing saved content** desaparece tras una lectura correcta o la siguiente comprobación exitosa de sesión.
- El caché está separado por sesión. Al cerrar sesión se invalida el acceso a la copia local y se intenta borrarla. Al actualizar desde una versión sin caché separado, vuelve a abrir la app con internet y visita el contenido para guardar una copia nueva.

### Panel docente (`src/features/teacher-dashboard/`)

```text
teacher-dashboard/
├── navigation/   # TeacherNavigator: COURSES → STUDENTS (dashboard del curso) → STUDENT_DETAIL
├── screens/      # TeacherDashboardScreen (selector de curso), CourseDashboardScreen, StudentDetailScreen
├── components/   # CourseCard, StudentRow, StudentListSkeleton, LessonAttempt, AnswerRow
├── hooks/        # useCourseDashboard (curso completo), useStudentActivity (un estudiante)
└── services/     # teacherApi.js (Marvin, T21) · teacherDashboard.js y courseStats.js (lógica pura)
```

**Dashboard del curso:** indicadores (estudiantes, actividades hechas, promedio de cuestionarios, avance general), barras de lecciones completadas por estudiante, columnas por **hora del día** en que se completan las actividades, cuadrícula de quién hizo qué, avance por lección, promedio de cuestionarios por estudiante y la lista de estudiantes. **Detalle del estudiante:** sus indicadores, sus horas y cada lección con sus respuestas.

- Las gráficas son componentes reutilizables en `src/shared/components/charts/` (`ChartCard`, `KpiGrid`, `BarList`, `HourColumnChart`, `CompletionGrid`). Usan `colors.chart` del tema: colores validados para modo oscuro (luminosidad, contraste ≥ 3:1 y daltonismo). Los valores siempre van escritos en texto; nunca dependen solo del color.
- **Horas:** la API solo guarda **cuándo** se completó cada lección (`fechaCompletado`) o el intento vigente de un cuestionario (`fechaEjecucion`). No registra cuánto tiempo practica un estudiante; la gráfica muestra la hora del día, en la hora local del teléfono.
- **Costo:** la API no tiene un resumen por curso. El dashboard pide el detalle de cada estudiante en cada lección, 8 a la vez (16 pedidos ≈ 6 s). Con cursos grandes conviene pedir a la docente una ruta de resumen.
- Los cursos salen de `usuario.cursos` (sesión). Con un solo curso entra directo; sin cursos muestra "No courses assigned". Un 403 (curso ajeno) muestra "You are not assigned to this course" sin Retry.

### Sesión y roles

- `useAuth()` expone `usuario`, `token`, `rol`, `estaAutenticado`, `cargando`, `login(username, password)` y `logout()`.
- El token se guarda cifrado con `expo-secure-store`. La contraseña nunca se guarda.
- Si el usuario tiene un rol que no es `ESTUDIANTE` ni `DOCENTE`, se cierra la sesión y el login muestra "Unrecognized role".
- **Sesión al instante:** `restaurarSesion()` entra con el usuario guardado sin esperar al servidor y devuelve `verificar: true`. `AuthContext` llama `verificarSesion()` en segundo plano: actualiza el usuario, cierra la sesión solo con un `401` y, si el servidor no responde, mantiene la sesión. Las sesiones sin usuario guardado (de versiones anteriores) esperan a `GET /auth/me` una única vez.

### Rendimiento y caché

La API tarda 1–2 s por pedido (hasta ~60 s si el servidor estaba dormido), así que la app no espera al servidor para mostrar lo que ya tiene:

- **Despertar el servidor:** `App.jsx` llama `wakeUpServer()` (pide `/health` sin esperar) apenas arranca la app.
- **Caché única** (`src/shared/cache/queryCache.js`): guarda en memoria y en el teléfono lo último de cada consulta, separado por sesión, y lo borra al cerrar sesión. Si dos pantallas piden lo mismo a la vez, se hace un solo pedido. Nunca guarda contraseñas ni tokens. `offlineCache.js` (T39) usa esta misma caché: `conCache()` y `CACHE_KEYS` funcionan igual que antes y las copias ya guardadas siguen sirviendo.
- **`useCachedResource(key, load, { maxAge })`:** muestra al instante la copia guardada y, si tiene más de `maxAge` ms (30 s por defecto), la actualiza en segundo plano. El estado de carga solo aparece cuando no hay copia. `refreshIfStale()` sirve para volver a una pantalla; `refresh()`, para deslizar y recargar.
- **Claves e invalidación:** las claves del módulo de Inglés están en `lessons/services/queryKeys.js` (`LESSON_QUERY`). Al marcar una lección como estudiada o terminar un cuestionario, `inglesApi.js` marca como viejos el contenido y las lecciones (`PROGRESS_QUERY_PREFIXES`), y se vuelven a pedir al mostrarse.
- **Pantallas del estudiante:**
  - El **mapa** aparece al instante con la copia guardada. Al volver, se actualiza solo si la copia tiene más de 30 s o fue invalidada.
  - La **lección** pide la lección y el historial del cuestionario a la vez (el mapa pasa el `cuestionarioId`) y se guarda (`LESSON_QUERY.vistaLeccion`).
  - El **repaso de unidad** usa el contenido y las lecciones ya guardados (`lessonQueries.js`) y guarda el repaso armado.
  - El **glosario** muestra la lista completa guardada mientras la actualiza.
- **Precarga** (`lessons/services/prefetch.js` y `teacherQueries.js`): al entrar, `AppNavigator` trae en segundo plano el mapa y el glosario (estudiante) o la base de cada curso (docente). Al completar una galaxia se precargan sus lecciones para el repaso final.
- **Dashboard docente por etapas:**
  - La lista y los indicadores básicos aparecen primero.
  - Las gráficas aparecen cuando llega la actividad (8 pedidos a la vez, con barra de avance), o al instante si hay copia.
  - El detalle de un estudiante reutiliza lo que ya trajo el dashboard.
  - `UpdatedAgo` muestra de cuándo son los datos.
- **Animaciones que no se ven, quietas:** las animaciones en bucle (planeta actual, nave, astronauta y esqueletos) usan `useAnimationsActive()` (`shared/hooks/`). Se detienen si la pantalla no está enfocada (las pestañas y las pantallas de abajo en la pila siguen montadas), si la app está en segundo plano o si el usuario activó "reducir movimiento". En `Planet`, solo el planeta actual escucha el foco (componente `Latido`), así los demás planetas SVG no se vuelven a dibujar.
- **Listas:** la lista de estudiantes del dashboard usa `FlatList`, con las gráficas como encabezado, así en cursos grandes solo se dibujan las filas visibles. Las filas y tarjetas que se repiten (`StudentRow`, `CourseCard`, `TermCard`, `ReviewLessonCard`) y las gráficas del curso usan `memo`.
- **Regla:** no envuelvas una función de `inglesApi.js` en `fetchQuery` con su misma clave, porque `conCache` ya usa `fetchQuery` y la app se quedaría esperando para siempre. Para "copia reciente o pedir", usa las funciones de `lessonQueries.js`.

Cada funcionalidad tiene la misma organización:

```text
src/features/lessons/
├── components/   # Componentes propios de la funcionalidad
├── screens/      # Pantallas
└── services/     # Llamadas a la API
```

### Convenciones

- Usa siempre los colores y tamaños de `src/config/theme.js` y los componentes compartidos de `src/shared/components/` (por ejemplo, `Button`). No escribas colores a mano ni crees botones propios.
- La URL de la API se toma solo de `src/config/apiConfig.js`.
- Nombres:
  - Carpetas en minúscula, sin tildes y con guiones (`teacher-dashboard`).
  - Componentes en PascalCase con extensión `.jsx` (`QuizCard.jsx`).
  - Funciones y servicios en camelCase con extensión `.js` (`authService.js`).

### Requisitos del ERS

- Texto de cuerpo de al menos 16 sp.
- Contraste mínimo de 4.5:1.
- Pantallas desde 360 dp de ancho, sin scroll horizontal.
- Indicador de carga si algo tarda más de 1 segundo.
- Mensajes de error comprensibles.
- Funcionamiento en Android 12 o superior.

## 7. Flujo de trabajo con Git

### Ramas

| Rama | Para qué sirve |
|---|---|
| `main` | Rama de integración y versión estable. |
| `feature/s2-quiz` | Rama de trabajo para el cierre del Sprint 2. |
| `feature/<código-de-tarjeta>` | Trabajo de una tarjeta, por ejemplo `feature/SQ-01`. |

### Crear tu rama

Crea siempre tu rama desde `main` actualizado:

```bash
git checkout main
```

```bash
git pull --ff-only origin main
```

```bash
git checkout -b feature/SQ-01
```

### Mensajes de commit

Se usa Conventional Commits en español, con el código de la tarjeta entre paréntesis: `tipo(CÓDIGO): descripción`.

| Tipo | Cuándo usarlo |
|---|---|
| `feat` | Funcionalidad nueva |
| `fix` | Corrección de un error |
| `chore` | Configuración y mantenimiento |
| `docs` | Documentación |
| `style` | Formato, sin cambiar el comportamiento |
| `refactor` | Reorganización del código, sin cambiar el comportamiento |

Ejemplos:

```text
feat(SQ-01): pantalla de lista de unidades
fix(SQ-08): corregir el cálculo del puntaje del cuestionario
docs(SQ-03): agregar guía de instalación al README
```

### Antes de subir tus cambios

Estos tres comandos deben terminar sin errores:

```bash
npm run format
```

```bash
npm run lint
```

```bash
npm test
```

Después, prueba la app en tu celular.

### Pull Requests

- Abre el PR de integración contra **`main`**. Para el cierre del Sprint 2, la rama de origen es `feature/s2-quiz`.
- El título lleva el código de la tarjeta, por ejemplo `feat(SQ-01): pantalla de lista de unidades`.
- La descripción explica qué se hizo y cómo probarlo.
- Lo revisa y aprueba **otro integrante** del equipo antes de integrarlo.

Plantilla de descripción:

```markdown
## Tarjeta
SQ-01

## Qué se hizo
- 

## Cómo probarlo
1. 

## Checklist
- [ ] `npm run lint` pasa sin errores
- [ ] `npm run format` aplicado
- [ ] Probado en el celular
```

### Mantener tu rama actualizada

Trae los cambios de `main` con frecuencia para evitar conflictos:

```bash
git pull origin main
```

Si aparece un conflicto, pide ayuda al equipo y no borres código ajeno.

## 8. Scripts disponibles

Se ejecutan con `npm run <script>`, por ejemplo `npm run lint`. `start` también funciona como `npm start`.

| Script | Comando | Para qué sirve |
|---|---|---|
| `start` | `expo start` | Inicia el servidor de desarrollo y muestra el código QR. |
| `android` | `expo start --android` | Inicia el servidor y abre la app en un emulador o dispositivo Android conectado a la computadora. Con Expo Go no lo necesitas. |
| `ios` | `expo start --ios` | Inicia el servidor y abre la app en el simulador de iOS (solo en Mac con Xcode). Con Expo Go no lo necesitas. |
| `web` | `expo start --web` | Abre la versión web. SmartQuest es una app móvil y este modo no está configurado. |
| `lint` | `eslint .` | Revisa el código y el formato, sin modificar archivos. |
| `format` | `prettier --write .` | Da formato al código. Modifica los archivos. Los `README.md` están excluidos. |
| `test` | `jest` | Corre las pruebas automáticas (`src/**/__tests__/*.test.js`). Se usa como `npm test`. |

### Pruebas automáticas

- Usan `jest-expo` (dependencia de desarrollo; después de actualizar tu rama ejecuta `npm install`).
- Se escriben junto al código, en una carpeta `__tests__` (por ejemplo `src/features/lessons/services/__tests__/lessons.test.js`).
- Prueban la lógica pura y la caché: `queryCache` y `offlineCache`, `lessonQueries`, `normalizeUnits` y `buildGalaxies`, `practiceBank`, `review`, `courseStats` y `apiMessages`.
- Para AsyncStorage usa su simulador: `jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))`.
- Si agregas lógica nueva en `services/`, agrega su prueba.

## 9. Instalar el APK de prueba (T40)

El APK se genera con [EAS Build](https://docs.expo.dev/build/introduction/) usando el perfil `preview` de `eas.json` (`buildType: apk`, se instala directo, sin tienda).

El APK 0.2.0 está pendiente de generación.

**Requisitos:** un teléfono Android 12 o superior con internet para el primer inicio de sesión.

1. Cuando el build esté disponible, abre en el teléfono el enlace que genere EAS y descarga el archivo `.apk`.
2. Ábrelo. Si Android lo pide, permite **instalar apps de origen desconocido** para el navegador o el gestor de archivos.
3. Abre **SmartQuest** e inicia sesión con `alumno1` / `Estudiante123!` o `profesor1` / `Docente123!`. El primer inicio puede tardar hasta 1 minuto mientras el servidor de Render despierta.
4. Sin conexión se ven el mapa, las lecciones ya abiertas y el glosario guardado; el cuestionario y "Mark as studied" necesitan internet.

**Para generar un APK nuevo** (requiere la cuenta de Expo del equipo):

```bash
npx eas-cli@latest login
```

```bash
npx eas-cli@latest build -p android --profile preview
```

Si EAS pide vincular el proyecto, selecciona el proyecto de Expo del equipo con una cuenta autorizada. El paquete de Android configurado es `com.smartquest.app`.

## 10. Equipo

| Integrante | Rol |
|---|---|
|  |  |
|  |  |
|  |  |
