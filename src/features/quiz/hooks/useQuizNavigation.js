// Dueña: Estrella. Navegación del cuestionario, separada de la pantalla:
// - Si el estudiante intenta salir con un intento en curso, pregunta "Leave quiz?" y,
//   si confirma, abandona el intento antes de salir.
// - Cuando llega el resultado, abre la pantalla de resultados (una sola vez y solo si
//   el cuestionario está a la vista y no hay una salida pendiente).
import { useIsFocused, usePreventRemove } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { ENGLISH_ROUTES } from '../../lessons/api';

/**
 * @param {object} navigation navegación de la pantalla del cuestionario
 * @param {object} quiz lo que devuelve useQuiz()
 * @param {{ cuestionarioId: string|number, leccionId: string|number }} ids
 */
export function useQuizNavigation(navigation, quiz, { cuestionarioId, leccionId }) {
  const { abandon, attempt, pending, result } = quiz;
  const isFocused = useIsFocused();
  const openedResult = useRef(false);
  const [exitAction, setExitAction] = useState(null);

  usePreventRemove(!result && Boolean(attempt || pending === 'start'), ({ data }) => {
    setExitAction((current) => current ?? data.action);
  });

  useEffect(() => {
    if (!exitAction) return;
    Alert.alert(
      'Leave quiz?',
      'Your current attempt will end on this device.',
      [
        { text: 'Stay', style: 'cancel', onPress: () => setExitAction(null) },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            abandon();
            navigation.dispatch(exitAction);
          },
        },
      ],
      { cancelable: false },
    );
  }, [abandon, exitAction, navigation]);

  useEffect(() => {
    if (!result || !isFocused || exitAction || openedResult.current) return;
    openedResult.current = true;
    navigation.replace(ENGLISH_ROUTES.QUIZ_RESULT, {
      resultado: result,
      preguntas: attempt.preguntas,
      intentoId: attempt.intentoId,
      cuestionarioId,
      leccionId,
    });
  }, [attempt, cuestionarioId, exitAction, isFocused, leccionId, navigation, result]);
}
