// Dueño: Liam (T15). Búsqueda en el glosario con espera (debounce).
// - Espera 400 ms desde la última letra antes de pedir a la API.
// - Con el campo vacío pide de inmediato el glosario completo.
// - Solo la última búsqueda puede actualizar el estado (las respuestas viejas se ignoran).
// - El glosario completo se guarda en la caché compartida: al volver a la pestaña se ve al
//   instante (lo que dejó la precarga o la visita anterior) y se actualiza en segundo plano.
import { useEffect, useRef, useState } from 'react';

import { isFresh, peekCache, readCache } from '../../../shared/cache/queryCache';
import { buscarGlosario } from '../services/inglesApi';
import { LESSON_QUERY } from '../services/queryKeys';

const ESPERA_BUSQUEDA_MS = 400;
const ERROR_POR_DEFECTO = 'Could not load the glossary. Please try again.';
const GLOSARIO_MAX_AGE_MS = 5 * 60 * 1000;

function aLista(data) {
  return Array.isArray(data) ? data : [];
}

// Glosario completo: muestra la copia (memoria o teléfono) y, si está vieja, la pide a la
// API. buscarGlosario('') guarda la respuesta y comparte el pedido con la precarga.
async function cargarGlosarioCompleto(force, alTenerCopia) {
  const guardado = await readCache(LESSON_QUERY.GLOSARIO);
  if (guardado) alTenerCopia(aLista(guardado.data));
  if (!force && isFresh(guardado, GLOSARIO_MAX_AGE_MS)) return guardado.data;
  return buscarGlosario('');
}

/**
 * @param {string} texto lo que escribe el usuario en el buscador
 * @returns {{ busqueda: string, terminos: Array|null, cargando: boolean, error: string|null, reintentar: () => void }}
 *   terminos es null hasta que llega la primera respuesta.
 */
export function useGlossarySearch(texto) {
  const [terminos, setTerminos] = useState(() => {
    const copia = peekCache(LESSON_QUERY.GLOSARIO);
    return copia ? aLista(copia.data) : null;
  });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [reintentos, setReintentos] = useState(0);
  const ultimaPeticion = useRef(0);
  const reintentosVistos = useRef(0);

  const busqueda = texto.trim();

  useEffect(() => {
    const idBusqueda = ++ultimaPeticion.current;
    const espera = busqueda ? ESPERA_BUSQUEDA_MS : 0;

    const temporizador = setTimeout(async () => {
      setCargando(true);
      setError(null);

      const esActual = () => idBusqueda === ultimaPeticion.current;
      // Un "Retry" siempre vuelve a pedir a la API, aunque la copia sea reciente.
      const forzar = reintentos !== reintentosVistos.current;
      reintentosVistos.current = reintentos;

      try {
        const data = busqueda
          ? await buscarGlosario(busqueda)
          : await cargarGlosarioCompleto(forzar, (copia) => esActual() && setTerminos(copia));
        if (esActual()) {
          setTerminos(aLista(data));
        }
      } catch (e) {
        if (idBusqueda === ultimaPeticion.current) {
          setError(e?.message || ERROR_POR_DEFECTO);
        }
      } finally {
        if (idBusqueda === ultimaPeticion.current) {
          setCargando(false);
        }
      }
    }, espera);

    return () => {
      clearTimeout(temporizador);
      ultimaPeticion.current += 1;
    };
  }, [busqueda, reintentos]);

  const reintentar = () => setReintentos((n) => n + 1);

  return { busqueda, terminos, cargando, error, reintentar };
}
