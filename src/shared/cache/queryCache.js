// Caché única de datos de la API. La usan offlineCache.js (copia para usar sin conexión)
// y useCachedResource (mostrar al instante lo último que se trajo).
// - En memoria: lo último de cada consulta, con la hora en que llegó.
// - En el teléfono (AsyncStorage): para mostrar datos al reabrir la app antes de que
//   responda el servidor, o sin conexión. Solo datos de la API: nunca token ni contraseña.
// - Pedidos únicos: si dos pantallas piden lo mismo a la vez, se hace un solo pedido.
// - Separada por sesión (cada sesión tiene su propio identificador) y borrada al cerrar sesión.
// El formato guardado ({ guardadoEn, datos } bajo @smartquest/cache/sesion/<id>/) es el
// mismo de T39, así las copias que ya existen en los teléfonos siguen sirviendo.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_PREFIX = '@smartquest/cache/';

let sesionActual = null; // identificador opaco de la sesión, o null sin sesión
const memoria = new Map(); // clave completa → { data, updatedAt }
const enCurso = new Map(); // clave completa → Promise
const invalidaciones = []; // { prefijo, en }: copias guardadas antes de `en` están viejas

function prefijoDeSesion(sesion) {
  return `${STORAGE_PREFIX}sesion/${sesion}/`;
}

function claveCompleta(key, sesion = sesionActual) {
  return `${sesion}:${key}`;
}

function marcarSiFueInvalidada(key, entrada) {
  const vieja = invalidaciones.some(
    ({ prefijo, en }) => key.startsWith(prefijo) && entrada.updatedAt <= en,
  );
  return vieja ? { ...entrada, updatedAt: 0 } : entrada;
}

/** Cambia la sesión activa. Las consultas de otra sesión dejan de verse. */
export function setCacheSession(sesion) {
  if (sesion === sesionActual) return;
  sesionActual = sesion ?? null;
  memoria.clear();
  enCurso.clear();
  invalidaciones.length = 0;
}

export function getCacheSession() {
  return sesionActual;
}

/** Copia en memoria ({ data, updatedAt }) o null. Es síncrono: sirve para el primer render. */
export function peekCache(key) {
  const entrada = memoria.get(claveCompleta(key));
  return entrada ? marcarSiFueInvalidada(key, entrada) : null;
}

/** true si la copia existe y tiene menos de maxAge milisegundos. */
export function isFresh(entrada, maxAge) {
  return Boolean(entrada) && Date.now() - entrada.updatedAt < maxAge;
}

/** Lee una copia guardada en el teléfono de cualquier sesión (sin pasarla a memoria). */
export async function readStored(sesion, key) {
  if (!sesion) return null;
  try {
    const registro = await AsyncStorage.getItem(prefijoDeSesion(sesion) + key);
    if (!registro) return null;
    const { guardadoEn, datos } = JSON.parse(registro) ?? {};
    return datos == null ? null : { data: datos, updatedAt: guardadoEn ?? 0 };
  } catch {
    return null;
  }
}

/** Copia en memoria o, si no hay, la del teléfono (y la deja en memoria). */
export async function readCache(key) {
  const enMemoria = peekCache(key);
  if (enMemoria) return enMemoria;

  const sesion = sesionActual;
  const guardada = await readStored(sesion, key);
  if (!guardada || sesion !== sesionActual) return null;
  // Si mientras se leía llegó un dato nuevo, gana el de memoria.
  const completa = claveCompleta(key, sesion);
  if (!memoria.has(completa)) memoria.set(completa, guardada);
  return peekCache(key);
}

/**
 * Guarda datos de la sesión activa. Sin sesión no guarda nada.
 * Si el dato es el mismo objeto que ya estaba (otra capa ya lo guardó), solo
 * actualiza la hora y no vuelve a escribir en el teléfono.
 */
export function writeCache(key, data, { persist = true, sesion = sesionActual } = {}) {
  if (!sesion || sesion !== sesionActual || data == null) return;
  const completa = claveCompleta(key, sesion);
  const anterior = memoria.get(completa);
  const updatedAt = Date.now();
  memoria.set(completa, { data, updatedAt });
  if (!persist || anterior?.data === data) return;

  const registro = JSON.stringify({ guardadoEn: updatedAt, datos: data });
  AsyncStorage.setItem(prefijoDeSesion(sesion) + key, registro).catch(() => {
    // Sin espacio o sin permiso: no es grave, solo no habrá copia en el teléfono.
  });
}

/**
 * Trae datos con loader() y los guarda. Si ya hay un pedido igual en curso, lo comparte.
 * Si la copia en memoria tiene menos de maxAge y no se fuerza, no pide nada.
 * @returns {Promise<any>} los datos
 */
export function fetchQuery(key, loader, { maxAge = 0, force = false, persist = true } = {}) {
  const sesion = sesionActual;
  const completa = claveCompleta(key, sesion);
  const entrada = peekCache(key);
  if (!force && isFresh(entrada, maxAge)) {
    return Promise.resolve(entrada.data);
  }
  if (enCurso.has(completa)) {
    return enCurso.get(completa);
  }

  const pedido = Promise.resolve()
    .then(loader)
    .then((data) => {
      writeCache(key, data, { persist, sesion });
      return data;
    })
    .finally(() => {
      if (enCurso.get(completa) === pedido) enCurso.delete(completa);
    });
  enCurso.set(completa, pedido);
  return pedido;
}

/**
 * Marca como viejas las consultas cuya clave empieza con alguno de los prefijos
 * (en memoria y en el teléfono). Se vuelven a pedir la próxima vez que se muestren.
 */
export function invalidateCache(...prefijos) {
  const en = Date.now();
  prefijos.forEach((prefijo) => invalidaciones.push({ prefijo, en }));
}

/** Borra la caché en memoria y todas las copias de SmartQuest en el teléfono. */
export async function clearCache() {
  memoria.clear();
  enCurso.clear();
  invalidaciones.length = 0;
  try {
    const claves = await AsyncStorage.getAllKeys();
    const nuestras = claves.filter((clave) => clave.startsWith(STORAGE_PREFIX));
    if (nuestras.length > 0) {
      await AsyncStorage.multiRemove(nuestras);
    }
  } catch {
    // Una nueva sesión usa su propio prefijo aunque falle el borrado.
  }
}
