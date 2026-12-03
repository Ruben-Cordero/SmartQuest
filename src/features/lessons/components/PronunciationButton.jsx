// Dueño: Liam (T20, T37). Botón de pronunciación del glosario.
// 1. Si el término trae linkAudio, reproduce ese MP3 con expo-audio.
// 2. Si no lo trae, o el audio no empieza a sonar en AUDIO_TIMEOUT_MS, usa la voz
//    del teléfono (expo-speech) leyendo el campo `palabra`.
// 3. Si fallan las dos, el botón queda en estado de error con el aviso
//    "Audio not available" y la app sigue funcionando.
// Solo suena un término a la vez: tocar otro (o salir del glosario) detiene el anterior.
import Ionicons from '@expo/vector-icons/Ionicons';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, layout, radius, spacing, typography } from '../../../config/theme';

// Tiempo máximo para que el MP3 empiece a sonar antes de pasar a la voz del teléfono.
const AUDIO_TIMEOUT_MS = 4000;
const AVISO_SIN_AUDIO = 'Audio not available';

const INACTIVO = { palabra: null, fase: 'inactivo' };
let estadoActual = INACTIVO;
let solicitudActual = 0;
const oyentes = new Set();
let audioPreparado = null;
// Reproductor del MP3 que está sonando (solo uno a la vez).
let reproductorActual = null;

// En iPhone, sin esto el audio no suena si el teléfono está en modo silencio.
// Se configura una sola vez; si falla, se intenta reproducir igual.
function prepararAudio() {
  if (!audioPreparado) {
    audioPreparado = setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }
  return audioPreparado;
}

function cambiarEstado(nuevo) {
  estadoActual = nuevo;
  oyentes.forEach((avisar) => avisar(nuevo));
}

// Detiene y libera el reproductor del MP3 (los reproductores creados a mano no se
// liberan solos: sin remove() quedarían ocupando memoria).
function liberarReproductor() {
  const reproductor = reproductorActual;
  reproductorActual = null;
  if (!reproductor) return;
  try {
    reproductor.pause();
    reproductor.remove();
  } catch {
    // Ya estaba liberado: no hay nada que hacer.
  }
}

/** Detiene la pronunciación actual (MP3 o voz), también al salir del glosario. */
export function detenerPronunciacion() {
  solicitudActual += 1;
  liberarReproductor();
  cambiarEstado(INACTIVO);
  Speech.stop().catch(() => {});
}

// Lee la palabra con la voz del teléfono. Es el respaldo cuando no hay MP3.
function leerConVoz(palabra, solicitud) {
  const vigente = () => solicitud === solicitudActual;

  Speech.stop()
    .catch(() => {})
    .then(() => {
      if (!vigente()) return;
      Speech.speak(palabra, {
        language: 'en-US',
        rate: 0.85,
        pitch: 1,
        onStart: () => vigente() && cambiarEstado({ palabra, fase: 'sonando' }),
        onDone: () => vigente() && cambiarEstado(INACTIVO),
        onStopped: () => vigente() && cambiarEstado(INACTIVO),
        onError: () => vigente() && cambiarEstado({ palabra, fase: 'error' }),
      });
    });
}

// Reproduce el MP3 de linkAudio. Si no empieza a sonar a tiempo o falla al crearse,
// llama a alFallar() para pasar a la voz del teléfono.
function reproducirMp3(palabra, linkAudio, solicitud, alFallar) {
  const vigente = () => solicitud === solicitudActual;
  let empezo = false;

  let reproductor;
  try {
    reproductor = createAudioPlayer({ uri: linkAudio });
  } catch {
    alFallar();
    return;
  }
  reproductorActual = reproductor;

  const espera = setTimeout(() => {
    if (!empezo && vigente()) {
      liberarReproductor();
      alFallar();
    }
  }, AUDIO_TIMEOUT_MS);

  reproductor.addListener('playbackStatusUpdate', (status) => {
    if (!vigente()) return;
    if (status?.playing && !empezo) {
      empezo = true;
      clearTimeout(espera);
      cambiarEstado({ palabra, fase: 'sonando' });
    }
    if (status?.didJustFinish) {
      clearTimeout(espera);
      liberarReproductor();
      cambiarEstado(INACTIVO);
    }
  });

  try {
    reproductor.play();
  } catch {
    clearTimeout(espera);
    liberarReproductor();
    alFallar();
  }
}

function reproducir(palabra, linkAudio) {
  // Identificador para que los avisos de una reproducción anterior no afecten la nueva.
  detenerPronunciacion();
  const solicitud = solicitudActual;
  cambiarEstado({ palabra, fase: 'cargando' });

  prepararAudio().then(() => {
    if (solicitud !== solicitudActual) return;
    if (linkAudio) {
      reproducirMp3(palabra, linkAudio, solicitud, () => leerConVoz(palabra, solicitud));
    } else {
      leerConVoz(palabra, solicitud);
    }
  });
}

function limpiarTexto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

export default function PronunciationButton({ palabra, linkAudio, style }) {
  const [estado, setEstado] = useState(estadoActual);

  useEffect(() => {
    oyentes.add(setEstado);
    return () => oyentes.delete(setEstado);
  }, []);

  const texto = limpiarTexto(palabra);
  if (!texto) return null;
  const enlace = limpiarTexto(linkAudio);

  const fase = estado.palabra === texto ? estado.fase : 'inactivo';
  const ocupado = fase === 'cargando' || fase === 'sonando';
  const conError = fase === 'error';

  const alTocar = () => {
    if (ocupado) detenerPronunciacion();
    else reproducir(texto, enlace);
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
