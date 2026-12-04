// Dueño: Liam (T39). Estado "sin conexión" de toda la app.
// - offlineCache.js lo enciende cuando muestra datos guardados porque la API no respondió.
// - Lo apaga la siguiente respuesta correcta de la API.
// Las pantallas lo leen con el hook useOfflineStatus() (no importan este archivo).

let sinConexion = false;
const oyentes = new Set();

/** @returns {boolean} true si la app está mostrando contenido guardado por falta de conexión. */
export function estaSinConexion() {
  return sinConexion;
}

/** Cambia el estado y avisa a quienes lo escuchan (solo si de verdad cambió). */
export function marcarSinConexion(valor) {
  const nuevo = Boolean(valor);
  if (nuevo === sinConexion) return;
  sinConexion = nuevo;
  oyentes.forEach((avisar) => avisar());
}

/**
 * Suscribe una función a los cambios de estado.
 * @returns {() => void} función para cancelar la suscripción
 */
export function suscribirConexion(oyente) {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}
