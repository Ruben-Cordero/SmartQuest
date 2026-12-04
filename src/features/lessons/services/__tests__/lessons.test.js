import { buildGalaxies, galaxyName, PLANET_STATE } from '../galaxy';
import { LESSON_STATUS, normalizeUnits } from '../lessons';

const contenido = {
  unidades: [
    {
      id: 2,
      orden: 2,
      titulo: 'Unit 2: Travel',
      lecciones: [{ id: 21, orden: 1, titulo: 'Airport', estado: 'PENDIENTE' }],
    },
    {
      id: 1,
      orden: 1,
      titulo: 'Unit 1: Everyday Life',
      lecciones: [
        { id: 12, orden: 2, titulo: 'Habits', estado: 'PENDIENTE' },
        {
          id: 11,
          orden: 1,
          titulo: 'Routines',
          estado: 'ESTUDIADO',
          tieneCuestionario: true,
          cuestionarioId: 7,
        },
      ],
    },
    { id: 3, orden: 3, titulo: 'Unit 3: Empty', lecciones: [] },
  ],
};

describe('normalizeUnits', () => {
  const unidades = normalizeUnits(contenido);

  it('ordena unidades y lecciones por "orden"', () => {
    expect(unidades.map((u) => u.id)).toEqual(['1', '2', '3']);
    expect(unidades[0].lessons.map((l) => l.id)).toEqual(['11', '12']);
  });

  it('adapta los campos de la API', () => {
    expect(unidades[0].lessons[0]).toEqual({
      id: '11',
      title: 'Routines',
      status: LESSON_STATUS.STUDIED,
      hasQuiz: true,
      cuestionarioId: 7,
    });
  });

  it('tolera respuestas vacías', () => {
    expect(normalizeUnits(null)).toEqual([]);
  });
});

describe('buildGalaxies', () => {
  const galaxias = buildGalaxies(normalizeUnits(contenido));

  it('omite unidades sin lecciones', () => {
    expect(galaxias).toHaveLength(2);
  });

  it('la primera lección no estudiada es la actual y el resto queda bloqueado', () => {
    expect(galaxias[0].planets.map((p) => p.state)).toEqual([
      PLANET_STATE.COMPLETED,
      PLANET_STATE.CURRENT,
    ]);
    expect(galaxias[1].planets[0].state).toBe(PLANET_STATE.LOCKED);
    expect(galaxias[0]).toMatchObject({ completed: 1, total: 2, currentIndex: 1 });
  });

  it('galaxyName quita el prefijo "Unit N:"', () => {
    expect(galaxyName('Unit 1: Everyday Life')).toBe('Everyday Life');
    expect(galaxyName('Unidad 2 - Viajes')).toBe('Viajes');
    expect(galaxyName('Unit 3:')).toBe('Unit 3:');
  });
});
