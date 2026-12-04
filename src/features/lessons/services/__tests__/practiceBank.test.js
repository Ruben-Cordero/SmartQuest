import {
  calificarPractica,
  getPracticeBank,
  mezclarPreguntas,
  reducirPractica,
} from '../practiceBank';

const pregunta = (id, correcta) => ({
  id,
  opciones: [1, 2, 3, 4].map((o) => ({ id: o, texto: `op ${o}` })),
  opcionCorrectaId: correcta,
  explicacion: `porque ${correcta}`,
});

describe('banco de práctica', () => {
  // "Unit 1" tiene id 5 en la base de datos.
  it('la unidad 1 (id 5) trae un banco válido de 10 preguntas', () => {
    const banco = getPracticeBank('5');
    expect(banco).toHaveLength(10);
  });

  it('una unidad sin banco devuelve null', () => {
    expect(getPracticeBank('no-existe')).toBeNull();
  });

  it('mezclar conserva las mismas preguntas sin cambiar el original', () => {
    const original = [pregunta('a', 1), pregunta('b', 2), pregunta('c', 3)];
    const mezcla = mezclarPreguntas(original);
    expect(mezcla).not.toBe(original);
    expect(mezcla.map((p) => p.id).sort()).toEqual(['a', 'b', 'c']);
  });
});

describe('reducirPractica', () => {
  const inicio = reducirPractica(null, {
    tipo: 'iniciar',
    preguntas: [pregunta('a', 1), pregunta('b', 2)],
  });

  it('selecciona, confirma y avanza', () => {
    let estado = reducirPractica(inicio, { tipo: 'seleccionar', preguntaId: 'a', opcionId: 1 });
    expect(estado.seleccion).toBe(1);
    estado = reducirPractica(estado, { tipo: 'confirmar', preguntaId: 'a' });
    expect(estado.respuestas[0]).toMatchObject({ acerto: true, opcionCorrectaId: 1 });
    estado = reducirPractica(estado, { tipo: 'avanzar', preguntaId: 'a' });
    expect(estado).toMatchObject({ indice: 1, seleccion: null });
  });

  it('ignora acciones de otra pregunta, cambios tras confirmar y confirmar sin elegir', () => {
    expect(reducirPractica(inicio, { tipo: 'confirmar', preguntaId: 'a' })).toBe(inicio);
    expect(reducirPractica(inicio, { tipo: 'seleccionar', preguntaId: 'b', opcionId: 2 })).toBe(
      inicio,
    );
    let estado = reducirPractica(inicio, { tipo: 'seleccionar', preguntaId: 'a', opcionId: 3 });
    estado = reducirPractica(estado, { tipo: 'confirmar', preguntaId: 'a' });
    expect(reducirPractica(estado, { tipo: 'seleccionar', preguntaId: 'a', opcionId: 1 })).toBe(
      estado,
    );
  });

  it('aprueba con 80 % o más', () => {
    const r = (acerto) => ({ acerto });
    expect(calificarPractica([r(true), r(true), r(true), r(true), r(false)])).toEqual({
      aciertos: 4,
      porcentaje: 80,
      aprobado: true,
    });
    expect(calificarPractica([r(true), r(false)]).aprobado).toBe(false);
  });
});
