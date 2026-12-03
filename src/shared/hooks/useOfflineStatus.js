// Dueño: Liam (T39). Devuelve true mientras la app muestra contenido guardado
// porque la API no respondió. Se actualiza solo cuando cambia el estado.
import { useSyncExternalStore } from 'react';

import { estaSinConexion, suscribirConexion } from '../services/connectionStatus';

export function useOfflineStatus() {
  return useSyncExternalStore(suscribirConexion, estaSinConexion, estaSinConexion);
}
