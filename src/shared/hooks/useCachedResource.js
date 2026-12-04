// Como useAsyncResource, pero muestra al instante la última copia guardada (en memoria o
// en el teléfono) y la actualiza en segundo plano solo si está vieja. El esqueleto de
// carga aparece únicamente cuando no hay ninguna copia (la primera vez).
import { useCallback, useEffect, useRef, useState } from 'react';

import { isFresh, peekCache, readCache, writeCache } from '../cache/queryCache';
import { ASYNC_STATUS } from './useAsyncResource';

const DEFAULT_ERROR = 'Something went wrong. Please try again.';
const DEFAULT_MAX_AGE_MS = 30 * 1000;

function estadoInicial(key) {
  const copia = peekCache(key);
  return {
    key,
    data: copia?.data ?? null,
    updatedAt: copia?.updatedAt ?? null,
    status: copia ? ASYNC_STATUS.SUCCESS : ASYNC_STATUS.LOADING,
    error: '',
    errorStatus: undefined,
    refreshing: false,
  };
}

/**
 * @param {string} key clave de la caché (ver queryKeys.js de cada funcionalidad).
 *   Si cambia (otra lección, otro curso), se muestra la copia de la nueva clave.
 * @param {() => Promise<any>} load función que trae los datos. Debe ser estable
 *   (una función del servicio o envuelta en useCallback).
 * @param {object} [opciones]
 * @param {number} [opciones.maxAge=30000] milisegundos que una copia se considera actual.
 * @param {boolean} [opciones.persist=true] false para guardarla solo en memoria.
 * @returns {{
 *   data: any, status: string, updatedAt: number|null, error: string,
 *   errorStatus: number|undefined, refreshing: boolean,
 *   retry: () => void, refresh: () => void, refreshIfStale: () => void
 * }}
 *   - retry: tras un error sin copia, vuelve a cargar mostrando el estado de carga.
 *   - refresh: vuelve a pedir a la API aunque la copia sea reciente (deslizar para recargar).
 *   - refreshIfStale: vuelve a pedir solo si la copia está vieja o fue invalidada
 *     (por ejemplo, al volver a una pantalla).
 *   Si una actualización falla y había copia, se sigue mostrando la copia.
 */
export function useCachedResource(key, load, opciones = {}) {
  const { maxAge = DEFAULT_MAX_AGE_MS, persist = true } = opciones;
  const [estado, setEstado] = useState(() => estadoInicial(key));
  const [intento, setIntento] = useState(0);
  const forzar = useRef(false);

  // Cambió la clave: se muestra lo que haya guardado para la nueva (patrón de React
  // "ajustar el estado al cambiar una prop", sin esperar a un efecto).
  let actual = estado;
  if (estado.key !== key) {
    actual = estadoInicial(key);
    setEstado(actual);
  }

  useEffect(() => {
    let activo = true;
    const forzado = forzar.current;
    forzar.current = false;

    async function sincronizar() {
      const copia = await readCache(key);
      if (!activo) return;
      if (copia) {
        setEstado((previo) =>
          previo.key === key && previo.updatedAt === copia.updatedAt
            ? previo
            : {
                ...previo,
                key,
                data: copia.data,
                updatedAt: copia.updatedAt,
                status: ASYNC_STATUS.SUCCESS,
              },
        );
      }
      if (!forzado && isFresh(copia, maxAge)) {
        setEstado((previo) => (previo.refreshing ? { ...previo, refreshing: false } : previo));
        return;
      }

      try {
        const data = await load();
        writeCache(key, data, { persist });
        if (!activo) return;
        setEstado({
          key,
          data,
          updatedAt: Date.now(),
          status: ASYNC_STATUS.SUCCESS,
          error: '',
          errorStatus: undefined,
          refreshing: false,
        });
      } catch (e) {
        if (!activo) return;
        setEstado((previo) =>
          previo.data != null
            ? { ...previo, refreshing: false }
            : {
                ...previo,
                key,
                data: null,
                status: ASYNC_STATUS.ERROR,
                error: e?.message || DEFAULT_ERROR,
                errorStatus: e?.status,
                refreshing: false,
              },
        );
      }
    }

    sincronizar();
    return () => {
      activo = false;
    };
  }, [key, load, maxAge, persist, intento]);

  const retry = useCallback(() => {
    forzar.current = true;
    setEstado((previo) => ({
      ...previo,
      status: ASYNC_STATUS.LOADING,
      error: '',
      errorStatus: undefined,
    }));
    setIntento((n) => n + 1);
  }, []);

  const refresh = useCallback(() => {
    forzar.current = true;
    setEstado((previo) => ({ ...previo, refreshing: true }));
    setIntento((n) => n + 1);
  }, []);

  const refreshIfStale = useCallback(() => {
    if (!isFresh(peekCache(key), maxAge)) {
      setIntento((n) => n + 1);
    }
  }, [key, maxAge]);

  const { data, status, updatedAt, error, errorStatus, refreshing } = actual;
  return {
    data,
    status,
    updatedAt,
    error,
    errorStatus,
    refreshing,
    retry,
    refresh,
    refreshIfStale,
  };
}
