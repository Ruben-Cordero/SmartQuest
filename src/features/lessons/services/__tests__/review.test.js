import { contieneTermino, formasDelTermino, palabrasClaveDeUnidad } from '../review';

describe('palabras clave del repaso', () => {
  it('separa las formas de un término', () => {
    expect(formasDelTermino('Go / Went (past)')).toEqual(['Go', 'Went']);
  });

  it('busca palabras completas y acepta plurales', () => {
    expect(contieneTermino('I have many habits', 'Habit')).toBe(true);
    expect(contieneTermino('She is willing', 'will')).toBe(false);
  });

  it('devuelve los términos encontrados, sin repetir y en orden alfabético', () => {
    const lecciones = [{ titulo: 'Routines', definicion: 'We wake up early every day.' }];
    const glosario = [
      { id: 2, palabra: 'Wake up' },
      { id: 1, palabra: 'Early' },
      { id: 1, palabra: 'Early' },
      { id: 3, palabra: 'Airport' },
    ];
    expect(palabrasClaveDeUnidad(lecciones, glosario).map((t) => t.palabra)).toEqual([
      'Early',
      'Wake up',
    ]);
  });
});
