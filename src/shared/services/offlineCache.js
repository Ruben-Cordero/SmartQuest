// Dueño: Liam (T39). Caché offline básico con AsyncStorage.
// Guarda una COPIA de lo que la API ya respondió (contenido, lecciones abiertas,
// glosario y usuario de la sesión) para mostrarlo cuando no hay conexión.
// La regla del proyecto se mantiene: los datos vienen de la API; el caché solo
// repite la última respuesta. Las acciones que escriben (cuestionario, marcar como
// estudiado) nunca usan caché: sin conexión fallan con su mensaje normal.
import {
  clearCache,
  getCacheSession,
  readCache,
  readStored,
  setCacheSession,
  fetchQuery,
  writeCache,
} from '../cache/queryCache';
import { marcarSinConexion } from './connectionStatus';

// Desde la optimización de rendimiento, las copias viven en la caché única
// (shared/cache/queryCache.js), que también usan las pantallas para mostrar datos al
// instante. Este archivo conserva sus funciones y su comportamiento sin conexión.
const CLAVE_USUARIO = 'usuario-sesion';

export function establecerCacheSesion(identificador) {
  setCacheSession(identificador || null);
  marcarSinConexion(false);
}

// Claves usadas por inglesApi.js. Si se agrega una lectura nueva, se suma aquí.
export const CACHE_KEYS = {
  CONTENIDO: 'contenido-ingles',
  GLOSARIO: 'glosario-ingles',
  leccion: (id) => `leccion-${id}`,
};

/**
 * true si el error ocurrió porque la API no respondió (sin internet o servidor
 * dormido), y no porque respondió con un error (401, 404, 500...).
 * pedir() de apiClient.js marca estos errores con sinConexion = true.
 */
export function esErrorDeConexion(error) {
  return error?.sinConexion === true;
}

/**
 * Hace la petición a la API y guarda la respuesta. Si la API no responde y hay
 * una copia guardada, devuelve la copia y marca la app como "sin conexión".
 *
 * @param {string} clave una de CACHE_KEYS
 * @param {() => Promise<any>} peticion función del servicio (por ejemplo, () => pedir(...))
 * @param {object} [opciones]
 * @param {boolean} [opciones.guardar=true] false para no sobrescribir la copia (por
 *   ejemplo, una búsqueda no debe reemplazar el glosario completo guardado)
 * @param {(guardado: any) => any} [opciones.adaptarGuardado] transforma la copia antes
 *   de devolverla (por ejemplo, filtrar el glosario guardado cuando se busca sin conexión)
 */
export async function conCache(clave, peticion, opciones = {}) {
  const { guardar = true, adaptarGuardado = (guardado) => guardado } = opciones;
  const sesion = getCacheSession();
  try {
    // Con guardar, el pedido se comparte si otra pantalla ya lo hizo (por ejemplo, la precarga).
    const datos = guardar ? await fetchQuery(clave, peticion, { force: true }) : await peticion();
    if (sesion && sesion === getCacheSession()) {
      marcarSinConexion(false);
    }
    return datos;
  } catch (error) {
    // La copia se usa solo si no hubo respuesta HTTP y la sesión sigue siendo la misma.
    if (
      sesion &&
      sesion === getCacheSession() &&
      error?.status == null &&
      esErrorDeConexion(error)
    ) {
      const guardado = await readCache(clave);
      if (guardado && sesion === getCacheSession()) {
        marcarSinConexion(true);
        return adaptarGuardado(guardado.data);
      }
    }
    throw error;
  }
}

// Solo los datos del usuario que se muestran en pantalla. Nunca el token ni la contraseña.
function datosPublicosDelUsuario(usuario) {
  const { id, username, nombreCompleto, rol, colegio, curso, cursos } = usuario ?? {};
  return { id, username, nombreCompleto, rol, colegio, curso, cursos };
}

/** Guarda el usuario de la sesión para poder abrir la app sin conexión. */
export function guardarUsuarioSesion(usuario) {
  if (!getCacheSession() || !usuario?.rol) return Promise.resolve();
  writeCache(CLAVE_USUARIO, datosPublicosDelUsuario(usuario));
  return Promise.resolve();
}

/** @returns {Promise<object|null>} el usuario guardado para esa sesión. */
export async function leerUsuarioSesion(identificador) {
  const guardado = await readStored(identificador, CLAVE_USUARIO);
  return guardado?.data ?? null;
}

/**
 * Borra todo el caché de SmartQuest. Se llama al cerrar sesión para que el
 * siguiente usuario no vea el progreso ni los datos del anterior.
 */
export function limpiarCache() {
  return clearCache();
}
