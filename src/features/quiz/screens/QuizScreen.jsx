import { useIsFocused, usePreventRemove } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import ErrorState from '../../../shared/components/ErrorState';
import LoadingState from '../../../shared/components/LoadingState';
import { ProgressBar, SpaceBackground, SpaceButton } from '../../../shared/components/space';
import { screenContent } from '../../../shared/styles/layout';
import { ENGLISH_ROUTES } from '../../lessons/navigation/routes';
import QuestionCard from '../components/QuestionCard';
import QuizTimer from '../components/QuizTimer';
import { useQuiz } from '../hooks/useQuiz';
import { useQuizTimer } from '../hooks/useQuizTimer';

const EDGES = ['left', 'right', 'bottom'];

function QuizContent({ navigation, cuestionarioId, leccionId }) {
  const quiz = useQuiz(navigation, cuestionarioId);
  const {
    abandon,
    attempt,
    deadline,
    error,
    expired,
    index,
    pending,
    feedback,
    result,
    selectedId,
  } = quiz;
  const isFocused = useIsFocused();
  const openedResult = useRef(false);
  const [exitAction, setExitAction] = useState(null);
  const remaining = useQuizTimer(deadline, !expired && !result, quiz.expire);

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

  if (!attempt && !error) return <LoadingState message="Loading quiz..." />;

  if (!attempt) {
    return (
      <ScrollView contentContainerStyle={screenContent}>
        <ErrorState message={error} onRetry={quiz.start} />
      </ScrollView>
    );
  }

  if (result) return <LoadingState message="Opening results..." />;

  if (deadline == null) {
    return (
      <ScrollView contentContainerStyle={[screenContent, styles.content]}>
        <ErrorState message="The quiz time limit is unavailable." />
        <SpaceButton title="Return to Lesson" onPress={() => navigation.goBack()} />
      </ScrollView>
    );
  }

  if (expired) {
    return (
      <ScrollView contentContainerStyle={[screenContent, styles.content]}>
        <QuizTimer seconds={0} />
        {pending || !error ? (
          <LoadingState message="Time is up. Finishing quiz..." />
        ) : (
          <ErrorState message={`Time is up. ${error}`} onRetry={quiz.finish} />
        )}
      </ScrollView>
    );
  }

  const question = attempt.preguntas[index];
  const total = attempt.preguntas.length;
  const lastQuestion = index === total - 1;

  return (
    <ScrollView key={question.id} contentContainerStyle={[screenContent, styles.content]}>
      {remaining != null ? <QuizTimer seconds={remaining} /> : null}
      <Text style={styles.progress}>
        Question {index + 1} of {total}
      </Text>
      <ProgressBar value={index + 1} max={total} accessibilityLabel="Quiz progress" />
      <QuestionCard
        question={question}
        selectedId={selectedId}
        feedback={feedback}
        pending={Boolean(pending)}
        onSelect={quiz.select}
      />
      {error ? <ErrorState message={error} /> : null}
      {feedback ? (
        <SpaceButton
          title={lastQuestion ? 'Finish Quiz' : 'Next Question'}
          onPress={() => quiz.advance(question.id)}
          disabled={Boolean(pending)}
          loading={pending === 'finish'}
        />
      ) : (
        <SpaceButton
          title="Confirm"
          onPress={() => quiz.confirm(question.id)}
          disabled={selectedId == null || Boolean(pending)}
          loading={pending === 'answer'}
        />
      )}
    </ScrollView>
  );
}

export default function QuizScreen({ navigation, route }) {
  const { cuestionarioId, leccionId } = route.params ?? {};
  return (
    <SpaceBackground edges={EDGES} seed="quiz">
      {cuestionarioId && leccionId ? (
        <QuizContent
          navigation={navigation}
          cuestionarioId={cuestionarioId}
          leccionId={leccionId}
        />
      ) : (
        <ScrollView contentContainerStyle={[screenContent, styles.content]}>
          <ErrorState message="This quiz is unavailable." />
          <SpaceButton title="Return to Lesson" onPress={() => navigation.goBack()} />
        </ScrollView>
      )}
    </SpaceBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  progress: {
    fontFamily: fonts.heading,
    fontSize: typography.label,
    color: colors.textMuted,
  },
});
