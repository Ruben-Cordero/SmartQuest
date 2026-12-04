// Dueño: Liam (T36). Estado de un intento de práctica de unidad (solo en el teléfono:
// no cuenta para la nota oficial). La lógica pura (mezclar, calificar, avanzar) está en
// services/practiceBank.js; este hook la conecta con React para la pantalla.
import { useCallback, useReducer } from 'react';

import { calificarPractica, mezclarPreguntas, reducirPractica } from '../services/practiceBank';

function iniciar(preguntas) {
  return reducirPractica(null, { tipo: 'iniciar', preguntas: mezclarPreguntas(preguntas) });
}

/**
 * @param {object[]} banco preguntas de la unidad (getPracticeBank)
 * @returns {{
 *   preguntas: object[], indice: number, total: number, seleccion: string|null,
 *   respuestas: object[], pregunta: object|undefined, respuesta: object|undefined,
 *   feedback: object|undefined, resultado: { aciertos: number, porcentaje: number, aprobado: boolean }|null,
 *   seleccionar: (preguntaId, opcionId) => void, confirmar: () => void,
 *   avanzar: () => void, reiniciar: () => void
 * }}
 *   pregunta es undefined cuando el intento terminó; entonces resultado trae la nota.
 */
export function useUnitPractice(banco) {
  const [estado, dispatch] = useReducer(reducirPractica, banco, iniciar);
  const { preguntas, indice, seleccion, respuestas } = estado;
  const pregunta = preguntas[indice];
  const respuesta = respuestas[indice];
  const preguntaId = pregunta?.id;

  const seleccionar = useCallback(
    (idPregunta, opcionId) => dispatch({ tipo: 'seleccionar', preguntaId: idPregunta, opcionId }),
    [],
  );
  const confirmar = useCallback(() => dispatch({ tipo: 'confirmar', preguntaId }), [preguntaId]);
  const avanzar = useCallback(() => dispatch({ tipo: 'avanzar', preguntaId }), [preguntaId]);
  const reiniciar = useCallback(
    () => dispatch({ tipo: 'iniciar', preguntas: mezclarPreguntas(banco) }),
    [banco],
  );

  return {
    preguntas,
    indice,
    total: preguntas.length,
    seleccion,
    respuestas,
    pregunta,
    respuesta,
    feedback: respuesta && {
      esCorrecta: respuesta.acerto,
      opcionCorrectaId: respuesta.opcionCorrectaId,
      explicacion: respuesta.solucion,
    },
    resultado: pregunta ? null : calificarPractica(respuestas),
    seleccionar,
    confirmar,
    avanzar,
    reiniciar,
  };
}
