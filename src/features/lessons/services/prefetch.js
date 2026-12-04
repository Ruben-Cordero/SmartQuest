// Dueño: Rubén. Precarga en segundo plano, para que al abrir una pantalla los datos ya
// estén (o se estén terminando de traer). Si hay copia reciente no se pide nada. Nunca
// muestra errores: la pantalla los mostrará si al abrirla siguen faltando datos.
import { mapWithConcurrency } from '../../../shared/utils/mapWithConcurrency';
import { loadContenido, loadGlosarioCompleto, loadTeoriaLeccion } from './lessonQueries';

// Igual que el repaso: pocas a la vez para no saturar el servidor compartido.
const LECCIONES_A_LA_VEZ = 3;
const unidadesPrecargadas = new Set();

/** Lo primero que ve el estudiante: el mapa y el glosario. */
export function prefetchStudentData() {
  loadContenido().catch(() => {});
  loadGlosarioCompleto().catch(() => {});
}

/**
 * Lecciones de una unidad completada (su agujero negro está disponible), para que el
 * repaso final abra al instante. Una vez por unidad mientras la app está abierta.
 */
export function prefetchUnitReview(unidadId, lessonIds) {
  if (unidadesPrecargadas.has(unidadId)) return;
  unidadesPrecargadas.add(unidadId);
  mapWithConcurrency(lessonIds, LECCIONES_A_LA_VEZ, loadTeoriaLeccion).catch(() => {});
}
