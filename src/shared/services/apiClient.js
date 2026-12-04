import { create } from 'axios';

import { API_BASE_URL, API_TIMEOUT_MS } from '../../config/apiConfig';
import { translateApiMessage } from './apiMessages';

// Cliente central: todas las llamadas a la API pasan por aquí.
const apiClient = create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

// Agrega (o quita) el token de sesión en todas las peticiones siguientes.
export function setAuthToken(token) {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

/**
 * Convierte un error de axios en un mensaje en inglés comprensible para el usuario.
 * Los mensajes de la API vienen en español: se traducen con apiMessages.js y, si no
 * se conocen, se usa un texto según el código HTTP. Nunca se muestra el texto original.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.code === 'ECONNABORTED') {
    return 'The server took too long to respond. Please try again.';
  }
  if (error?.response) {
    const { status, data } = error.response;
    return translateApiMessage(data?.message, status) || fallback;
  }
  if (error?.request) {
    return 'Could not reach the server. Check your internet connection.';
  }
  return error?.message || fallback;
}

/**
 * true si la petición salió pero el servidor no respondió (sin internet o tiempo
 * de espera agotado). Lo usa el caché offline (T39) para decidir si muestra datos guardados.
 */
export function esFallaDeConexion(error) {
  return Boolean(error?.request) && !error?.response;
}

// Devuelve los datos de la API y conserva el estado HTTP si el servidor respondió.
export async function pedir(peticion, fallback) {
  try {
    const response = await peticion();
    return response.data?.data;
  } catch (error) {
    const apiError = new Error(getErrorMessage(error, fallback));
    apiError.status = error?.response?.status;
    apiError.sinConexion = esFallaDeConexion(error);
    throw apiError;
  }
}

/**
 * Pide /health sin esperar la respuesta. El servidor gratuito se duerme cuando no se usa
 * y tarda hasta un minuto en despertar: así despierta mientras la app ya se muestra.
 */
export function wakeUpServer() {
  apiClient.get('/health').catch(() => {});
}

export default apiClient;
