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
  let abandoned = false;
  let state = {
    attempt: null,
    deadline: null,
    expired: false,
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
    if (abandoned || state.pending) return;
    update({ pending: action, error: null });
    try {
      await request();
    } catch (error) {
      onError(error);
    } finally {
      if (action !== 'start') expire();
      update({ pending: null });
      // Si el plazo venció durante el envío, se cierra después de recibir su respuesta.
      if (action === 'answer' && state.expired) finish();
    }
  }

  function start() {
    if (state.attempt) return;
    return run('start', async () => {
      const attempt = await iniciarCuestionario(cuestionarioId);
      if (attempt?.intentoId == null || !attempt.preguntas?.length) {
        throw new Error('The server returned an incomplete quiz.');
      }
      const seconds = attempt.tiempoLimiteSegundos;
      const deadline =
        Number.isFinite(seconds) && seconds >= 0 ? Date.now() + seconds * 1000 : null;
      update({ attempt, deadline });
    });
  }

  function currentQuestion() {
    return state.attempt?.preguntas[state.index];
  }

  function select(questionId, optionId) {
    if (abandoned || expire() || state.deadline == null) return;
    const question = currentQuestion();
    if (state.pending || state.feedback || question?.id !== questionId) return;
    if (question?.opciones.some((option) => option.id === optionId)) {
      update({ selectedId: optionId, error: null });
    }
  }

  function confirm(questionId) {
    if (abandoned || expire() || state.deadline == null) return;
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
    if (abandoned || expire() || state.deadline == null) return;
    if (state.pending || !state.feedback || state.result || currentQuestion()?.id !== questionId) {
      return;
    }
    if (state.index < state.attempt.preguntas.length - 1) {
      update({ index: state.index + 1, selectedId: null, feedback: null, error: null });
      return;
    }
    return finish();
  }

  function finish() {
    if (!state.attempt || state.result) return;
    return run('finish', async () => {
      const result = await finalizarCuestionario(state.attempt.intentoId);
      if (result?.intentoId !== state.attempt.intentoId) {
        throw new Error('The server did not return the result for this quiz.');
      }
      update({ result });
    });
  }

  function expire() {
    if (state.expired) return true;
    if (abandoned || state.result || state.deadline == null || Date.now() < state.deadline) {
      return false;
    }
    update({ expired: true });
    // Un cierre que ya está en curso cuenta como el intento de finalización.
    if (!state.pending) finish();
    return true;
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
    expire,
    finish,
    abandon() {
      abandoned = true;
    },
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
    expire: session.expire,
    finish: session.finish,
    abandon: session.abandon,
  };
}
