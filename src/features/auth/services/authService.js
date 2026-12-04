// Sesión del usuario: login, usuario actual y logout contra la API central
// (o contra el mock si USE_MOCK = true). SecureStore vincula el token con
// el identificador de su caché local. La contraseña nunca se almacena.
import * as SecureStore from 'expo-secure-store';

import { USE_MOCK } from '../../../config/apiConfig';
import apiClient, {
  esFallaDeConexion,
  getErrorMessage,
  setAuthToken,
} from '../../../shared/services/apiClient';
import { marcarSinConexion } from '../../../shared/services/connectionStatus';
import {
  establecerCacheSesion,
  guardarUsuarioSesion,
  leerUsuarioSesion,
  limpiarCache,
} from '../../../shared/services/offlineCache';
import { AUTH_ERRORS } from './authErrors';
import { mockGetMe, mockLogin } from './authService.mock';

const TOKEN_KEY = 'smartquest_token';
export const HTTP_UNAUTHORIZED = 401;

async function loginEnApi(username, password) {
  try {
    const response = await apiClient.post('/auth/login', { username, password });
    return response.data?.data;
  } catch (error) {
    if (error?.response?.status === HTTP_UNAUTHORIZED) {
      throw new Error(AUTH_ERRORS.INVALID_CREDENTIALS);
    }
    throw new Error(getErrorMessage(error, AUTH_ERRORS.INVALID_CREDENTIALS));
  }
}

async function getMeEnApi(token, opciones) {
  try {
    const response = await apiClient.get('/auth/me', {
      ...opciones,
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = response.data?.data;
    // Acepta tanto data: { usuario } como data: usuario.
    return data?.usuario ?? data;
  } catch (error) {
    const authError = new Error(getErrorMessage(error, AUTH_ERRORS.RESTORE_FAILED));
    // T39: AuthContext distingue "sin conexión" (se conserva la sesión) de un token
    // inválido (401, se cierra la sesión).
    authError.status = error?.response?.status;
    authError.sinConexion = esFallaDeConexion(error);
    throw authError;
  }
}

async function leerSesion() {
  const guardado = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!guardado) return null;
  // La versión anterior guardaba el token sin identificar su caché.
  return guardado.startsWith('{') ? JSON.parse(guardado) : { token: guardado };
}

async function crearSesion(token) {
  // Identificador opaco para separar copias locales, sin exponer el token en AsyncStorage.
  const cacheId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const sesion = { token, cacheId };
  await SecureStore.setItemAsync(TOKEN_KEY, JSON.stringify(sesion));
  await limpiarCache();
  return sesion;
}

function activarSesion({ token, cacheId }) {
  setAuthToken(token);
  establecerCacheSesion(cacheId);
}

/**
 * Inicia sesión y guarda el token.
 * @returns {Promise<{ token: string, usuario: object }>}
 */
export async function login(username, password) {
  const data = USE_MOCK
    ? await mockLogin(username, password)
    : await loginEnApi(username, password);

  if (!data?.token || !data?.usuario?.rol) {
    throw new Error(AUTH_ERRORS.INCOMPLETE_DATA);
  }

  activarSesion(await crearSesion(data.token));
  await guardarUsuarioSesion(data.usuario);
  return data;
}

/**
 * Devuelve el usuario de la sesión guardada.
 * @returns {Promise<object>} usuario
 */
export async function getMe(token, opciones) {
  const usuario = USE_MOCK ? await mockGetMe(token) : await getMeEnApi(token, opciones);
  if (!usuario?.rol) {
    throw new Error(AUTH_ERRORS.INCOMPLETE_DATA);
  }

  return usuario;
}

// Errores en los que el servidor no está disponible (sin internet, dormido o saturado):
// la sesión sigue siendo válida y se usa la copia guardada.
function esFallaTemporal(error) {
  return (
    error?.sinConexion || error?.status === 408 || error?.status === 429 || error?.status >= 500
  );
}

/**
 * Recupera la sesión guardada al abrir la app.
 * - Con usuario guardado: entra al instante, sin esperar al servidor (que puede tardar
 *   hasta un minuto si estaba dormido). Devuelve verificar = true para que AuthContext
 *   confirme la sesión en segundo plano con verificarSesion().
 * - Sin usuario guardado (sesiones de versiones anteriores): espera a GET /auth/me.
 * @returns {Promise<{ token: string, usuario: object, verificar: boolean }|null>}
 */
export async function restaurarSesion() {
  const sesion = await leerSesion();
  if (!sesion?.token) return null;

  const guardado = sesion.cacheId ? await leerUsuarioSesion(sesion.cacheId) : null;
  if (guardado?.rol) {
    activarSesion(sesion);
    return { token: sesion.token, usuario: guardado, verificar: true };
  }

  let usuario;
  try {
    usuario = await getMe(sesion.token);
  } catch (error) {
    if (error?.status === HTTP_UNAUTHORIZED) {
      await logout();
      return null;
    }
    throw error;
  }

  activarSesion(sesion.cacheId ? sesion : await crearSesion(sesion.token));
  await guardarUsuarioSesion(usuario);
  return { token: sesion.token, usuario, verificar: false };
}

/**
 * Confirma con la API una sesión que se abrió con el usuario guardado.
 * @returns {Promise<object|null>} el usuario actualizado, o null si el token venció (401).
 *   Si el servidor no responde, marca la app "sin conexión" y lanza el error: la sesión se
 *   mantiene y AuthContext vuelve a intentarlo cuando vuelva la conexión.
 */
export async function verificarSesion(token) {
  try {
    const usuario = await getMe(token);
    await guardarUsuarioSesion(usuario);
    marcarSinConexion(false);
    return usuario;
  } catch (error) {
    if (error?.status === HTTP_UNAUTHORIZED) return null;
    if (esFallaTemporal(error)) marcarSinConexion(true);
    throw error;
  }
}

/** Cierra la sesión: borra el token guardado y el caché offline del usuario. */
export async function logout() {
  setAuthToken(null);
  establecerCacheSesion(null);
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } finally {
    await limpiarCache();
  }
}
