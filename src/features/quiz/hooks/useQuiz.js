import { useEffect, useSyncExternalStore } from 'react';

import {
  finalizarCuestionario,
  iniciarCuestionario,
  responderPregunta,
} from '../../lessons/services/inglesApi';

// React Navigation conserva un objeto de navegación por entrada del stack,
// incluso si la pantalla se remonta o se vuelven a enviar sus parámetros.
const sessions = new WeakMap();
const ALREADY_CONFIRMED_MESSAGES = new Set([
  'This answer was already confirmed.',
  'Respuesta ya confirmada',
  'Esta pregunta ya ha sido confirmada y no puede ser modificada',
]);

function createSession(cuestionarioId) {
  const listeners = new Set();
  let state = {
    attempt: null,
    index: 0,
    selectedId: null,
    feedback: null,
    result: null,
    pending: null,
    error: null,
  };

  function update(changes) {
    state = { ...state, ...changes };
    listeners.forEach((listener) => listener());
  }

  async function run(action, request, onError = (error) => update({ error: error.message })) {
    if (state.pending) return;
    update({ pending: action, error: null });
    try {
      await request();
    } catch (error) {
      onError(error);
    } finally {
      update({ pending: null });
    }
  }

  function start() {
    if (state.attempt) return;
    return run('start', async () => {
      const attempt = await iniciarCuestionario(cuestionarioId);
      if (attempt?.intentoId == null || !attempt.preguntas?.length) {
        throw new Error('The server returned an incomplete quiz.');
      }
      update({ attempt });
    });
  }

  function currentQuestion() {
    return state.attempt?.preguntas[state.index];
  }

  function select(questionId, optionId) {
    const question = currentQuestion();
    if (state.pending || state.feedback || question?.id !== questionId) return;
    if (question?.opciones.some((option) => option.id === optionId)) {
      update({ selectedId: optionId, error: null });
    }
  }

  function confirm(questionId) {
    if (state.feedback || state.selectedId == null || currentQuestion()?.id !== questionId) return;
    return run(
      'answer',
      async () => {
        const feedback = await responderPregunta(
          state.attempt.intentoId,
          questionId,
          state.selectedId,
        );
        if (feedback?.preguntaId !== questionId || typeof feedback.esCorrecta !== 'boolean') {
          throw new Error('The server did not return feedback for this answer.');
        }
        update({ feedback });
      },
      (error) => {
        if (error.status === 400 && ALREADY_CONFIRMED_MESSAGES.has(error.message)) {
          // El 400 no incluye la opción registrada ni la corrección.
          update({ feedback: { alreadyConfirmed: true }, selectedId: null });
        } else {
          update({ error: error.message });
        }
      },
    );
  }

  function advance(questionId) {
    if (state.pending || !state.feedback || state.result || currentQuestion()?.id !== questionId) {
      return;
    }
    if (state.index < state.attempt.preguntas.length - 1) {
      update({ index: state.index + 1, selectedId: null, feedback: null, error: null });
      return;
    }
    return run('finish', async () => {
      const result = await finalizarCuestionario(state.attempt.intentoId);
      if (result?.intentoId !== state.attempt.intentoId) {
        throw new Error('The server did not return the result for this quiz.');
      }
      update({ result });
    });
  }

  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    ensureStarted() {
      if (!state.error && !state.pending) start();
    },
    start,
    select,
    confirm,
    advance,
  };
}

export function useQuiz(navigation, cuestionarioId) {
  let session = sessions.get(navigation);
  if (!session) {
    session = createSession(cuestionarioId);
    sessions.set(navigation, session);
  }

  const state = useSyncExternalStore(session.subscribe, session.getSnapshot);
  useEffect(() => session.ensureStarted(), [session]);

  return {
    ...state,
    start: session.start,
    select: session.select,
    confirm: session.confirm,
    advance: session.advance,
  };
}
