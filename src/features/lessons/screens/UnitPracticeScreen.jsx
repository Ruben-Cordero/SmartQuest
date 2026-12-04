import { ScrollView, StyleSheet, Text } from 'react-native';

import { colors, fonts, spacing, typography } from '../../../config/theme';
import {
  ProgressBar,
  ScreenTitle,
  SpaceBackground,
  SpaceButton,
  SpaceCard,
} from '../../../shared/components/space';
import { screenContent } from '../../../shared/styles/layout';
import { FeedbackItem, QuestionCard } from '../../quiz';
import { useUnitPractice } from '../hooks/useUnitPractice';
import { ENGLISH_ROUTES } from '../navigation/routes';
import { getPracticeBank } from '../services/practiceBank';

const EDGES = ['left', 'right', 'bottom'];

function Practice({ banco, volver }) {
  // El intento y sus respuestas solo viven en esta pantalla (hooks/useUnitPractice.js).
  const {
    preguntas,
    indice,
    total,
    seleccion,
    respuestas,
    pregunta,
    respuesta,
    feedback,
    resultado,
    seleccionar,
    confirmar,
    avanzar,
    reiniciar,
  } = useUnitPractice(banco);

  if (resultado) {
    const { aciertos, porcentaje, aprobado } = resultado;
    return (
      <ScrollView key="results" contentContainerStyle={[screenContent, styles.content]}>
        <SpaceCard style={styles.content}>
          <ScreenTitle title="Final Review Results" />
          <Text style={[styles.body, aprobado ? styles.passed : styles.failed]}>
            {aprobado ? 'Passed' : 'Not Passed'} · {aciertos} of {total} correct · {porcentaje}%
          </Text>
          <Text style={styles.body}>Passing score: 80%</Text>
          <ProgressBar value={aciertos} max={total} accessibilityLabel="Correct answers" />
        </SpaceCard>
        <SpaceButton title="Try Again" onPress={reiniciar} />
        <SpaceButton title="Back to Galaxy" variant="secondary" onPress={volver} />
        <Text accessibilityRole="header" style={styles.heading}>
          Answer Review
        </Text>
        {preguntas.map((item, index) => (
          <FeedbackItem
            key={item.id}
            number={index + 1}
            question={item}
            feedback={respuestas[index]}
          />
        ))}
      </ScrollView>
    );
  }

  return (
    <ScrollView key={pregunta.id} contentContainerStyle={[screenContent, styles.content]}>
      <ScreenTitle title={`Question ${indice + 1} of ${total}`} />
      <ProgressBar value={respuestas.length} max={total} accessibilityLabel="Questions answered" />
      <QuestionCard
        question={pregunta}
        selectedId={seleccion}
        feedback={feedback}
        onSelect={seleccionar}
      />
      {respuesta ? (
        <SpaceButton
          title={indice + 1 === total ? 'Finish Review' : 'Next Question'}
          onPress={avanzar}
        />
      ) : (
        <SpaceButton title="Confirm" disabled={seleccion === null} onPress={confirmar} />
      )}
    </ScrollView>
  );
}

export default function UnitPracticeScreen({ navigation, route }) {
  const unidadId = route.params?.unidadId;
  const banco = getPracticeBank(unidadId);
  const volver = () => navigation.popTo(ENGLISH_ROUTES.TOPICS);

  return (
    <SpaceBackground edges={EDGES} seed="unit-practice">
      {banco ? (
        <Practice key={unidadId} banco={banco} volver={volver} />
      ) : (
        <ScrollView contentContainerStyle={[screenContent, styles.content]}>
          <Text style={styles.body}>Practice questions are unavailable for this galaxy.</Text>
          <SpaceButton title="Back to Galaxy" variant="secondary" onPress={volver} />
        </ScrollView>
      )}
    </SpaceBackground>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  body: { fontFamily: fonts.body, fontSize: typography.body, color: colors.onSurface },
  heading: { fontFamily: fonts.heading, fontSize: typography.title, color: colors.onSurface },
  passed: { color: colors.success },
  failed: { color: colors.error },
});
