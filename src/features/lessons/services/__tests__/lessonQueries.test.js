// Lecturas que primero miran la caché y solo piden a la API si hace falta.
import AsyncStorage from '@react-native-async-storage/async-storage';

import { setCacheSession, writeCache } from '../../../../shared/cache/queryCache';
import { buscarGlosario, getContenidoIngles, getLeccion } from '../inglesApi';
import { loadContenido, loadGlosarioCompleto, loadTeoriaLeccion } from '../lessonQueries';
import { LESSON_QUERY } from '../queryKeys';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../inglesApi', () => ({
  getContenidoIngles: jest.fn(() => Promise.resolve({ unidades: [] })),
  buscarGlosario: jest.fn(() => Promise.resolve([])),
  getLeccion: jest.fn((id) => Promise.resolve({ id })),
}));

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  setCacheSession(null);
  setCacheSession('sesion-test');
});

it('con copia reciente no pide a la API', async () => {
  writeCache(LESSON_QUERY.CONTENIDO, { unidades: ['guardada'] });
  writeCache(LESSON_QUERY.GLOSARIO, ['guardado']);
  await expect(loadContenido()).resolves.toEqual({ unidades: ['guardada'] });
  await expect(loadGlosarioCompleto()).resolves.toEqual(['guardado']);
  expect(getContenidoIngles).not.toHaveBeenCalled();
  expect(buscarGlosario).not.toHaveBeenCalled();
});

it('sin copia pide a la API', async () => {
  await loadContenido();
  await loadGlosarioCompleto();
  expect(getContenidoIngles).toHaveBeenCalledTimes(1);
  expect(buscarGlosario).toHaveBeenCalledWith('');
});

it('la teoría de una lección usa cualquier copia guardada', async () => {
  writeCache(LESSON_QUERY.leccion(5), { id: 5, titulo: 'guardada' });
  await expect(loadTeoriaLeccion(5)).resolves.toEqual({ id: 5, titulo: 'guardada' });
  await loadTeoriaLeccion(6);
  expect(getLeccion).toHaveBeenCalledTimes(1);
  expect(getLeccion).toHaveBeenCalledWith(6);
});
