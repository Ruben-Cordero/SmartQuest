// Due?o: Liam (T20, T37). Bot?n de pronunciaci?n del glosario.
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, layout, radius, spacing, typography } from '../../../config/theme';

const AVISO_SIN_AUDIO = 'Audio not available';

const INACTIVO = { palabra: null, fase: 'inactivo' };
let estadoActual = INACTIVO;
let solicitudActual = 0;
const oyentes = new Set();

function cambiarEstado(nuevo) {
  estadoActual = nuevo;
  oyentes.forEach((avisar) => avisar(nuevo));
}

/** Detiene la voz e invalida los avisos de la solicitud anterior. */
export function detenerPronunciacion() {
  solicitudActual += 1;
  cambiarEstado(INACTIVO);
  Speech.stop().catch(() => {});
}

async function reproducir(palabra) {
  const solicitud = ++solicitudActual;
  const vigente = () => solicitud === solicitudActual;
  const marcarError = () => vigente() && cambiarEstado({ palabra, fase: 'error' });

  cambiarEstado({ palabra, fase: 'cargando' });

  try {
    await Speech.stop();
    if (!vigente()) return;

    Speech.speak(palabra, {
      language: 'en-US',
      rate: 0.85,
      pitch: 1,
      onStart: () => vigente() && cambiarEstado({ palabra, fase: 'sonando' }),
      onDone: () => vigente() && cambiarEstado(INACTIVO),
      onStopped: () => vigente() && cambiarEstado(INACTIVO),
      onError: marcarError,
    });
  } catch {
    marcarError();
  }
}

function limpiarTexto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

export default function PronunciationButton({ palabra, style }) {
  const [estado, setEstado] = useState(estadoActual);

  useEffect(() => {
    oyentes.add(setEstado);
    return () => oyentes.delete(setEstado);
  }, []);

  const texto = limpiarTexto(palabra);
  if (!texto) return null;

  const fase = estado.palabra === texto ? estado.fase : 'inactivo';
  const ocupado = fase === 'cargando' || fase === 'sonando';
  const conError = fase === 'error';

  const alTocar = () => {
    const { palabra: palabraActual, fase: faseActual } = estadoActual;
    if (palabraActual === texto && (faseActual === 'cargando' || faseActual === 'sonando')) {
      detenerPronunciacion();
    } else {
      reproducir(texto);
    }
  };

  return (
    <View style={[styles.wrapper, style]}>
      <Pressable
        onPress={alTocar}
        accessibilityRole="button"
        accessibilityLabel={
          ocupado ? `Stop pronunciation of ${texto}` : `Play pronunciation of ${texto}`
        }
        accessibilityHint={conError ? AVISO_SIN_AUDIO : undefined}
        accessibilityState={{ busy: fase === 'cargando' }}
        hitSlop={spacing.xs}
        style={({ pressed }) => [
          styles.button,
          conError && styles.buttonError,
          pressed && styles.pressed,
        ]}
        testID="pronunciation-button"
      >
        <Ionicons
          name={ocupado ? 'stop-circle' : conError ? 'volume-mute' : 'volume-high'}
          size={typography.title}
          color={conError ? colors.danger : colors.onPrimary}
        />
      </Pressable>
      {conError ? (
        <Text style={styles.aviso} accessibilityLiveRegion="polite">
          {AVISO_SIN_AUDIO}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center' },
  button: {
    width: layout.minTouchSize,
    height: layout.minTouchSize,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  buttonError: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: layout.borderWidth,
    borderColor: colors.danger,
  },
  pressed: { transform: [{ scale: 0.94 }], opacity: 0.85 },
  aviso: {
    marginTop: spacing.xs,
    maxWidth: layout.minTouchSize * 2,
    fontFamily: fonts.body,
    fontSize: typography.small,
    color: colors.danger,
    textAlign: 'center',
  },
});
