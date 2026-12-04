import {
  activityKey,
  average,
  buildCourseStats,
  flattenLessons,
  hourHistogram,
  hourLabel,
  toActivity,
} from '../courseStats';

const lessons = flattenLessons([
  {
    title: 'Unit 1',
    lessons: [
      { id: 'l1', title: 'A' },
      { id: 'l2', title: 'B' },
    ],
  },
]);
const students = [
  { id: 's1', name: 'Ana' },
  { id: 's2', name: 'Bruno' },
];
// Fechas en hora local para que el histograma no dependa de la zona horaria.
const a_las = (hora) => new Date(2026, 0, 10, hora, 15).toISOString();

describe('toActivity', () => {
  it('resume el detalle de la API', () => {
    expect(
      toActivity({
        estadoLeccion: 'ESTUDIADO',
        fechaCompletado: a_las(9),
        notaVigente: '6.5',
        tieneCuestionario: true,
      }),
    ).toEqual({ done: true, date: a_las(9), grade: 6.5, hasQuiz: true });
    expect(toActivity(null)).toBeNull();
  });
});

describe('utilidades', () => {
  it('average ignora lo que no es número', () => {
    expect(average([4, null, 6, NaN])).toBe(5);
    expect(average([])).toBeNull();
  });

  it('hourHistogram cuenta por hora y hourLabel la escribe en 12 h', () => {
    const horas = hourHistogram([a_las(9), a_las(9), a_las(21), 'no es fecha']);
    expect(horas[9]).toBe(2);
    expect(horas[21]).toBe(1);
    expect(horas.reduce((a, b) => a + b, 0)).toBe(3);
    expect(hourLabel(0)).toBe('12 AM');
    expect(hourLabel(13)).toBe('1 PM');
  });
});

describe('buildCourseStats', () => {
  const activities = new Map([
    [activityKey('s1', 'l1'), { done: true, date: a_las(9), grade: 6, hasQuiz: true }],
    [activityKey('s1', 'l2'), { done: true, date: a_las(10), grade: null, hasQuiz: false }],
    [activityKey('s2', 'l1'), { done: false, date: null, grade: 4, hasQuiz: true }],
  ]);
  const stats = buildCourseStats(students, lessons, activities);

  it('calcula los indicadores del curso', () => {
    expect(stats.kpis).toEqual({
      students: 2,
      activitiesDone: 2,
      activitiesTotal: 4,
      completion: 0.5,
      averageGrade: 5,
      quizzesTaken: 2,
      activeStudents: 1,
    });
  });

  it('ordena el ranking por lecciones hechas', () => {
    expect(stats.ranking.map((r) => r.id)).toEqual(['s1', 's2']);
  });

  it('cuenta el avance por lección y las horas', () => {
    expect(stats.perLesson.map((l) => l.done)).toEqual([1, 1]);
    expect(stats.hours[9] + stats.hours[10]).toBe(2);
  });
});
