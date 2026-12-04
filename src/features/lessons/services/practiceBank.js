// Unidad 1. Selecci?n revisada de los cuestionarios en docs/contenidos-sprint-2/unidad-1.
const bancos = {
  5: [
    {
      id: '5-1',
      leccionId: 5,
      enunciado: 'Choose the correct verb: I ___ breakfast at seven every day.',
      opciones: [
        { id: 1, texto: 'eat' },
        { id: 2, texto: 'eats' },
        { id: 3, texto: 'eating' },
        { id: 4, texto: 'ate' },
      ],
      opcionCorrectaId: 1,
      explicacion: 'Use the base form after I in the present simple.',
    },
    {
      id: '5-2',
      leccionId: 5,
      enunciado: 'Choose the correct verb: Mia ___ to school by bus every morning.',
      opciones: [
        { id: 1, texto: 'go' },
        { id: 2, texto: 'going' },
        { id: 3, texto: 'goes' },
        { id: 4, texto: 'went' },
      ],
      opcionCorrectaId: 3,
      explicacion: 'With Mia (she), add -es to go.',
    },
    {
      id: '5-4',
      leccionId: 5,
      enunciado: 'Complete the present simple question: ___ your brother play football on Fridays?',
      opciones: [
        { id: 1, texto: 'Do' },
        { id: 2, texto: 'Does' },
        { id: 3, texto: 'Is' },
        { id: 4, texto: 'Did' },
      ],
      opcionCorrectaId: 2,
      explicacion: 'Use Does with he and keep play in the base form.',
    },
    {
      id: '60001-1',
      leccionId: 60001,
      enunciado: "Which adverb means 'zero times'?",
      opciones: [
        { id: 1, texto: 'usually' },
        { id: 2, texto: 'never' },
        { id: 3, texto: 'often' },
        { id: 4, texto: 'always' },
      ],
      opcionCorrectaId: 2,
      explicacion: 'Never means something happens zero times.',
    },
    {
      id: '60001-3',
      leccionId: 60001,
      enunciado: 'Put the words in standard order: Ella / is / usually / early.',
      opciones: [
        { id: 1, texto: 'Ella usually early is.' },
        { id: 2, texto: 'Ella is early usually.' },
        { id: 3, texto: 'Ella usually is early usually.' },
        { id: 4, texto: 'Ella is usually early.' },
      ],
      opcionCorrectaId: 4,
      explicacion: 'Put usually after the verb be and before early.',
    },
    {
      id: '60002-1',
      leccionId: 60002,
      enunciado: 'Choose the past form: Yesterday, I ___ my room.',
      opciones: [
        { id: 1, texto: 'clean' },
        { id: 2, texto: 'cleans' },
        { id: 3, texto: 'cleaned' },
        { id: 4, texto: 'cleaning' },
      ],
      opcionCorrectaId: 3,
      explicacion: 'Clean is regular, so add -ed to form cleaned.',
    },
    {
      id: '60002-3',
      leccionId: 60002,
      enunciado: 'Choose the past form: They ___ English after dinner yesterday.',
      opciones: [
        { id: 1, texto: 'studyed' },
        { id: 2, texto: 'studying' },
        { id: 3, texto: 'study' },
        { id: 4, texto: 'studied' },
      ],
      opcionCorrectaId: 4,
      explicacion: 'Study ends in consonant + y, so change y to i and add -ed.',
    },
    {
      id: '60003-1',
      leccionId: 60003,
      enunciado: 'Choose the past form: Yesterday, we ___ to the park.',
      opciones: [
        { id: 1, texto: 'go' },
        { id: 2, texto: 'went' },
        { id: 3, texto: 'goed' },
        { id: 4, texto: 'going' },
      ],
      opcionCorrectaId: 2,
      explicacion: 'Went is the irregular past form of go.',
    },
    {
      id: '60003-2',
      leccionId: 60003,
      enunciado: 'Complete the sentence: Sam ___ an apple after lunch yesterday.',
      opciones: [
        { id: 1, texto: 'eats' },
        { id: 2, texto: 'eated' },
        { id: 3, texto: 'eaten' },
        { id: 4, texto: 'ate' },
      ],
      opcionCorrectaId: 4,
      explicacion: 'Ate is the simple past form of eat.',
    },
    {
      id: '60003-3',
      leccionId: 60003,
      enunciado: 'Choose the correct negative sentence.',
      opciones: [
        { id: 1, texto: "I didn't see the bus yesterday." },
        { id: 2, texto: "I didn't saw the bus yesterday." },
        { id: 3, texto: "I don't see the bus yesterday." },
        { id: 4, texto: 'I not saw the bus yesterday.' },
      ],
      opcionCorrectaId: 1,
      explicacion: "Use the base form see after didn't.",
    },
  ],
};

export function getPracticeBank(unidadId) {
  if (!Object.hasOwn(bancos, unidadId)) return null;
  const preguntas = bancos[unidadId];
  const validas = preguntas.every(
    ({ enunciado, opciones, opcionCorrectaId, explicacion }) =>
      enunciado.trim() &&
      explicacion.trim() &&
      opciones.length === 4 &&
      opciones.every(({ texto }) => texto.trim()) &&
      new Set(opciones.map(({ id }) => id)).size === 4 &&
      new Set(opciones.map(({ texto }) => texto.trim().toLowerCase())).size === 4 &&
      opciones.some(({ id }) => id === opcionCorrectaId),
  );
  return validas && preguntas.length === 10 && new Set(preguntas.map(({ id }) => id)).size === 10
    ? preguntas
    : null;
}

export function mezclarPreguntas(preguntas) {
  const mezcla = [...preguntas];
  for (let i = mezcla.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [mezcla[i], mezcla[j]] = [mezcla[j], mezcla[i]];
  }
  return mezcla;
}

export function calificarPractica(respuestas) {
  const aciertos = respuestas.filter(({ acerto }) => acerto).length;
  const porcentaje = (aciertos / respuestas.length) * 100;
  return { aciertos, porcentaje, aprobado: porcentaje >= 80 };
}

export function reducirPractica(estado, accion) {
  if (accion.tipo === 'iniciar') {
    return { preguntas: accion.preguntas, indice: 0, seleccion: null, respuestas: [] };
  }

  const { preguntas, indice, seleccion, respuestas } = estado;
  const pregunta = preguntas[indice];
  if (!pregunta || pregunta.id !== accion.preguntaId) return estado;

  const confirmada = respuestas.length > indice;
  if (accion.tipo === 'avanzar' && confirmada) {
    return { ...estado, indice: indice + 1, seleccion: null };
  }
  if (confirmada) return estado;

  if (accion.tipo === 'seleccionar' && pregunta.opciones.some(({ id }) => id === accion.opcionId)) {
    return { ...estado, seleccion: accion.opcionId };
  }
  if (accion.tipo === 'confirmar' && seleccion !== null) {
    const { opcionCorrectaId, explicacion } = pregunta;
    const respuesta = {
      acerto: seleccion === opcionCorrectaId,
      opcionSeleccionadaId: seleccion,
      opcionCorrectaId,
      solucion: explicacion,
    };
    return { ...estado, respuestas: [...respuestas, respuesta] };
  }
  return estado;
}
