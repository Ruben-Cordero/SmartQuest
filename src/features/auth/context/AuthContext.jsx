import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { useOfflineStatus } from '../../../shared/hooks/useOfflineStatus';
import { marcarSinConexion } from '../../../shared/services/connectionStatus';
import { AUTH_ERRORS } from '../services/authErrors';
import * as authService from '../services/authService';

const AuthContext = createContext(null);
const INTERVALO_RECONEXION_MS = 15000;
const TIEMPO_RECONEXION_MS = 5000;

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);
  // true mientras se recupera una sesión guardada al abrir la app.
  const [cargando, setCargando] = useState(true);
  // Mensaje para mostrar en el login tras un cierre de sesión forzado (p. ej. rol no reconocido).
  const [aviso, setAviso] = useState(null);
  const sinConexion = useOfflineStatus();

  useEffect(() => {
    let activo = true;

    async function recuperarSesion() {
      try {
        const sesion = await authService.restaurarSesion();
        if (activo && sesion) {
          setToken(sesion.token);
          setUsuario(sesion.usuario);
        }
      } catch (error) {
        if (activo) setAviso(error?.message || AUTH_ERRORS.RESTORE_FAILED);
      } finally {
        if (activo) setCargando(false);
      }
    }

    recuperarSesion();
    return () => {
      activo = false;
    };
  }, []);

  const login = useCallback(async (username, password) => {
    setAviso(null);
    const data = await authService.login(username, password);
    setToken(data.token);
    setUsuario(data.usuario);
    return data.usuario;
  }, []);

  const logout = useCallback(async (mensaje = null) => {
    try {
      await authService.logout();
    } finally {
      setToken(null);
      setUsuario(null);
      setAviso(typeof mensaje === 'string' ? mensaje : null);
    }
  }, []);

  useEffect(() => {
    if (!token || !sinConexion) return undefined;

    // Mientras se muestra la copia local, comprobar la recuperación sin escrituras.
    const controlador = new AbortController();
    let espera = setTimeout(comprobarConexion, INTERVALO_RECONEXION_MS);

    async function comprobarConexion() {
      try {
        await authService.getMe(token, {
          signal: controlador.signal,
          timeout: TIEMPO_RECONEXION_MS,
        });
        if (!controlador.signal.aborted) marcarSinConexion(false);
      } catch (error) {
        if (controlador.signal.aborted) return;
        if (error?.status === authService.HTTP_UNAUTHORIZED) {
          await logout(AUTH_ERRORS.SESSION_EXPIRED).catch(() => {});
        } else {
          espera = setTimeout(comprobarConexion, INTERVALO_RECONEXION_MS);
        }
      }
    }

    return () => {
      clearTimeout(espera);
      controlador.abort();
    };
  }, [logout, sinConexion, token]);

  const value = useMemo(
    () => ({
      usuario,
      token,
      rol: usuario?.rol ?? null,
      estaAutenticado: Boolean(token && usuario),
      cargando,
      aviso,
      login,
      logout,
    }),
    [usuario, token, cargando, aviso, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  }
  return context;
}
