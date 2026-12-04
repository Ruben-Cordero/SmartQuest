// Caché única (queryCache) y su uso para la copia offline (offlineCache, T39).
import AsyncStorage from '@react-native-async-storage/async-storage';

import { estaSinConexion } from '../../services/connectionStatus';
import {
  CACHE_KEYS,
  conCache,
  establecerCacheSesion,
  guardarUsuarioSesion,
  leerUsuarioSesion,
  limpiarCache,
} from '../../services/offlineCache';
import {
  fetchQuery,
  invalidateCache,
  isFresh,
  peekCache,
  readCache,
  setCacheSession,
  writeCache,
} from '../queryCache';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const MINUTO = 60 * 1000;
let ahora = 1_000_000;
const esperarEscrituras = () => new Promise((r) => setImmediate(r));
const sinConexion = () =>
  Promise.reject(Object.assign(new Error('Could not reach the server.'), { sinConexion: true }));

beforeEach(async () => {
  jest.spyOn(Date, 'now').mockImplementation(() => ahora);
  await limpiarCache();
  establecerCacheSesion('sesion-1');
});

afterEach(() => {
  jest.restoreAllMocks();
  ahora += MINUTO;
});

describe('fetchQuery', () => {
  it('comparte un pedido en curso con la misma clave', async () => {
    const loader = jest.fn(() => Promise.resolve({ v: 1 }));
    const [a, b] = await Promise.all([fetchQuery('k', loader), fetchQuery('k', loader)]);
    expect(loader).toHaveBeenCalledTimes(1);
    expect(a).toBe(b);
  });

  it('no vuelve a pedir si la copia es reciente, salvo que se fuerce', async () => {
    const loader = jest.fn(() => Promise.resolve(1));
    await fetchQuery('k', loader);
    await fetchQuery('k', loader, { maxAge: MINUTO });
    expect(loader).toHaveBeenCalledTimes(1);
    await fetchQuery('k', loader, { maxAge: MINUTO, force: true });
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('sin sesión no guarda nada', async () => {
    setCacheSession(null);
    await fetchQuery('k', () => Promise.resolve(1));
    expect(peekCache('k')).toBeNull();
  });
});

describe('invalidateCache', () => {
  it('marca viejas solo las claves con el prefijo', () => {
    writeCache('leccion-1', { id: 1 });
    writeCache('glosario', []);
    ahora += 1;
    invalidateCache('leccion-');
    expect(isFresh(peekCache('leccion-1'), MINUTO)).toBe(false);
    expect(isFresh(peekCache('glosario'), MINUTO)).toBe(true);
  });

  it('un dato nuevo después de invalidar vuelve a estar al día', () => {
    writeCache('leccion-1', { id: 1 });
    invalidateCache('leccion-');
    ahora += 1;
    writeCache('leccion-1', { id: 1, nuevo: true });
    expect(isFresh(peekCache('leccion-1'), MINUTO)).toBe(true);
  });
});

describe('copia en el teléfono', () => {
  it('sobrevive a reabrir la app y está separada por sesión', async () => {
    writeCache('contenido', { v: 1 });
    await esperarEscrituras();
    setCacheSession(null);
    setCacheSession('sesion-1');
    expect(peekCache('contenido')).toBeNull();
    expect((await readCache('contenido')).data).toEqual({ v: 1 });

    establecerCacheSesion('sesion-2');
    expect(await readCache('contenido')).toBeNull();
  });

  it('usa el formato de T39 ({ guardadoEn, datos })', async () => {
    writeCache('contenido', { v: 1 });
    await esperarEscrituras();
    const crudo = JSON.parse(
      await AsyncStorage.getItem('@smartquest/cache/sesion/sesion-1/contenido'),
    );
    expect(crudo).toEqual({ guardadoEn: ahora, datos: { v: 1 } });
  });

  it('limpiarCache borra memoria y teléfono', async () => {
    writeCache('contenido', { v: 1 });
    await esperarEscrituras();
    await limpiarCache();
    expect(peekCache('contenido')).toBeNull();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
  });
});

describe('conCache (modo sin conexión)', () => {
  it('sin conexión devuelve la copia y marca la app offline', async () => {
    await conCache(CACHE_KEYS.CONTENIDO, () => Promise.resolve({ v: 1 }));
    await expect(conCache(CACHE_KEYS.CONTENIDO, sinConexion)).resolves.toEqual({ v: 1 });
    expect(estaSinConexion()).toBe(true);
    await conCache(CACHE_KEYS.CONTENIDO, () => Promise.resolve({ v: 2 }));
    expect(estaSinConexion()).toBe(false);
  });

  it('con una respuesta HTTP de error no usa la copia', async () => {
    await conCache(CACHE_KEYS.CONTENIDO, () => Promise.resolve({ v: 1 }));
    const error500 = () => Promise.reject(Object.assign(new Error('500'), { status: 500 }));
    await expect(conCache(CACHE_KEYS.CONTENIDO, error500)).rejects.toThrow('500');
  });

  it('una búsqueda no reemplaza el glosario guardado', async () => {
    await conCache(CACHE_KEYS.GLOSARIO, () =>
      Promise.resolve([{ palabra: 'a' }, { palabra: 'b' }]),
    );
    await conCache(CACHE_KEYS.GLOSARIO, () => Promise.resolve([{ palabra: 'a' }]), {
      guardar: false,
    });
    expect(peekCache(CACHE_KEYS.GLOSARIO).data).toHaveLength(2);
  });
});

describe('usuario de la sesión', () => {
  it('se guarda sin token ni contraseña', async () => {
    await guardarUsuarioSesion({ id: 1, rol: 'ESTUDIANTE', token: 'x', password: 'y' });
    await esperarEscrituras();
    const usuario = await leerUsuarioSesion('sesion-1');
    expect(usuario).toMatchObject({ id: 1, rol: 'ESTUDIANTE' });
    expect(usuario).not.toHaveProperty('token');
    expect(usuario).not.toHaveProperty('password');
    expect(await leerUsuarioSesion('otra-sesion')).toBeNull();
  });
});
