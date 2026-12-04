// Dueño: Liam (T39). Caché offline básico con AsyncStorage.
// Guarda una COPIA de lo que la API ya respondió (contenido, lecciones abiertas,
// glosario y usuario de la sesión) para mostrarlo cuando no hay conexión.
// La regla del proyecto se mantiene: los datos vienen de la API; el caché solo
// repite la última respuesta. Las acciones que escriben (cuestionario, marcar como
// estudiado) nunca usan caché: sin conexión fallan con su mensaje normal.
import AsyncStorage from '@react-native-async-storage/async-storage';

import { marcarSinConexion } from './connectionStatus';

const PREFIJO = '@smartquest/cache/';
const CLAVE_USUARIO = 'usuario-sesion';
let sesionActiva = null;

export function establecerCacheSesion(identificador) {
  sesionActiva = identificador ? { prefijo: `${PREFIJO}sesion/${identificador}/` } : null;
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

/** Guarda datos en el caché. Si AsyncStorage falla, la app sigue sin caché. */
async function guardarEnCache(sesion, clave, datos) {
  try {
    const registro = JSON.stringify({ guardadoEn: Date.now(), datos });
    await AsyncStorage.setItem(sesion.prefijo + clave, registro);
  } catch {
    // Sin espacio o sin permiso: no es grave, solo no habrá copia offline.
  }
}

/** @returns {Promise<any|null>} los datos guardados, o null si no hay copia. */
async function leerDeCache(sesion, clave) {
  try {
    const registro = await AsyncStorage.getItem(sesion.prefijo + clave);
    if (!registro) return null;
    return JSON.parse(registro)?.datos ?? null;
  } catch {
    return null;
  }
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
  const sesion = sesionActiva;
  try {
    const datos = await peticion();
    if (sesion && sesion === sesionActiva) {
      marcarSinConexion(false);
      if (guardar && datos != null) {
        await guardarEnCache(sesion, clave, datos);
      }
    }
    return datos;
  } catch (error) {
    // La copia se usa solo si no hubo respuesta HTTP y la sesión sigue siendo la misma.
    if (sesion && sesion === sesionActiva && error?.status == null && esErrorDeConexion(error)) {
      const guardado = await leerDeCache(sesion, clave);
      if (guardado !== null && sesion === sesionActiva) {
        marcarSinConexion(true);
        return adaptarGuardado(guardado);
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
  if (!sesionActiva || !usuario?.rol) return Promise.resolve();
  return guardarEnCache(sesionActiva, CLAVE_USUARIO, datosPublicosDelUsuario(usuario));
}

/** @returns {Promise<object|null>} el usuario guardado para esa sesión. */
export function leerUsuarioSesion(identificador) {
  if (!identificador) return Promise.resolve(null);
  return leerDeCache({ prefijo: `${PREFIJO}sesion/${identificador}/` }, CLAVE_USUARIO);
}

/**
 * Borra todo el caché de SmartQuest. Se llama al cerrar sesión para que el
 * siguiente usuario no vea el progreso ni los datos del anterior.
 */
export async function limpiarCache() {
  try {
    const claves = await AsyncStorage.getAllKeys();
    const nuestras = claves.filter((clave) => clave.startsWith(PREFIJO));
    if (nuestras.length > 0) {
      await AsyncStorage.multiRemove(nuestras);
    }
  } catch {
    // Una nueva sesión usa su propio prefijo aunque falle el borrado.
  }
}
