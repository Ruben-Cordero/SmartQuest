// Dueño: Rubén. Datos del dashboard de un curso, cargados en dos etapas para que la
// pantalla aparezca rápido:
// 1. Base (estudiantes + lecciones): de la memoria si ya se vio (instantáneo) o de la
//    API (~2 s). Con ella ya se muestran los indicadores básicos y la lista.
// 2. Actividad (detalle de cada estudiante en cada lección): se pide de a 8 y la
//    pantalla se va actualizando con el avance ("8 / 16"). Si hay una copia guardada se
//    muestra mientras tanto. La API no tiene un resumen por curso (pedido a la docente).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { isFresh, readCache, writeCache } from '../../../shared/cache/queryCache';
import { useCachedResource } from '../../../shared/hooks/useCachedResource';
import { mapWithConcurrency } from '../../../shared/utils/mapWithConcurrency';
import { activityKey, buildCourseStats, toActivity } from '../services/courseStats';
import { TEACHER_MAX_AGE, TEACHER_QUERY } from '../services/queryKeys';
import { fetchCourseBase, loadStudentLesson } from '../services/teacherQueries';

// 8 a la vez: probado contra la API (16 detalles en ~6 s) sin saturar el servidor compartido.
const PETICIONES_SIMULTANEAS = 8;
// Cada cuántos resultados se actualiza la pantalla mientras llega la actividad.
const ACTUALIZAR_CADA = 8;

function useCourseActivity(cursoId, base) {
  const [actividad, setActividad] = useState({ entries: null, updatedAt: null });
  const [progreso, setProgreso] = useState({ loading: false, loaded: 0, total: 0 });
  const [attempt, setAttempt] = useState(0);
  const forzar = useRef(false);

  useEffect(() => {
    if (!base) return undefined;
    let activo = true;
    // La marca de "forzar" se borra solo al terminar: si esta carga se interrumpe (por
    // ejemplo, porque llegó una base nueva), la siguiente también será forzada.
    const forzado = forzar.current;
    const clave = TEACHER_QUERY.courseActivity(cursoId);

    async function cargar() {
      // Copia guardada (memoria o teléfono): se muestra mientras llega la nueva.
      const guardada = await readCache(clave);
      if (!activo) return;
      if (guardada) setActividad({ entries: guardada.data, updatedAt: guardada.updatedAt });
      if (!forzado && isFresh(guardada, TEACHER_MAX_AGE)) return;

      const pares = base.students.flatMap((s) => base.lessons.map((l) => ({ s, l })));
      const nuevas = {};
      let procesadas = 0;
      let pendientesDeMostrar = 0;
      setProgreso({ loading: true, loaded: 0, total: pares.length });

      await mapWithConcurrency(
        pares,
        PETICIONES_SIMULTANEAS,
        ({ s, l }) => loadStudentLesson(s.id, l.id, { force: forzado }),
        (indice, resultado) => {
          if (!activo) return;
          const { s, l } = pares[indice];
          if (resultado.ok) nuevas[activityKey(s.id, l.id)] = toActivity(resultado.value);
          procesadas += 1;
          pendientesDeMostrar += 1;
          // Se actualiza por tandas (no en cada resultado) para no redibujar de más.
          if (pendientesDeMostrar >= ACTUALIZAR_CADA || procesadas === pares.length) {
            pendientesDeMostrar = 0;
            setProgreso((p) => ({ ...p, loaded: procesadas }));
            if (!guardada) setActividad({ entries: { ...nuevas }, updatedAt: null });
          }
        },
      );
      if (!activo) return;

      forzar.current = false;
      writeCache(clave, nuevas);
      setActividad({ entries: nuevas, updatedAt: Date.now() });
      setProgreso({
        loading: false,
        loaded: pares.length,
        total: pares.length,
        failed: pares.length - Object.keys(nuevas).length,
      });
    }

    cargar();
    return () => {
      activo = false;
    };
  }, [cursoId, base, attempt]);

  const refresh = useCallback(() => {
    forzar.current = true;
    setAttempt((n) => n + 1);
  }, []);

  return { ...actividad, progreso, refresh };
}

export function useCourseDashboard(cursoId) {
  const cargarBase = useCallback(() => fetchCourseBase(cursoId), [cursoId]);
  const base = useCachedResource(TEACHER_QUERY.courseBase(cursoId), cargarBase, {
    maxAge: TEACHER_MAX_AGE,
  });
  const actividad = useCourseActivity(cursoId, base.data);

  const stats = useMemo(() => {
    if (!base.data || !actividad.entries) return null;
    const mapa = new Map(Object.entries(actividad.entries));
    return buildCourseStats(base.data.students, base.data.lessons, mapa);
  }, [base.data, actividad.entries]);

  const { refresh: refrescarBase } = base;
  const { refresh: refrescarActividad } = actividad;
  const refresh = useCallback(() => {
    refrescarBase();
    refrescarActividad();
  }, [refrescarBase, refrescarActividad]);

  return {
    data: base.data,
    stats,
    status: base.status,
    error: base.error,
    errorStatus: base.errorStatus,
    retry: base.retry,
    refresh,
    // La ruedita de recarga solo gira en actualizaciones en segundo plano; la primera
    // carga de actividad tiene su propia barra de avance.
    refreshing: base.refreshing || (actividad.progreso.loading && actividad.updatedAt != null),
    activity: {
      ...actividad.progreso,
      updatedAt: actividad.updatedAt,
      // Hay datos de actividad para dibujar las gráficas (completos o una copia guardada).
      ready:
        Boolean(actividad.entries) && (!actividad.progreso.loading || actividad.updatedAt != null),
    },
  };
}
