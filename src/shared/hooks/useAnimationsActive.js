// Dice si las animaciones en bucle (planeta actual, nave, astronauta, esqueletos) deben
// moverse. Se detienen cuando no se ven, para ahorrar batería y dejar libre el hilo de
// la interfaz para la pantalla visible:
// - el usuario activó "reducir movimiento" en el sistema;
// - la pantalla no está enfocada (las pestañas y las pantallas de abajo en la pila
//   siguen montadas: el mapa sigue ahí mientras se ve una lección);
// - la app está en segundo plano.
// Funciona también fuera de un navegador (en ese caso solo mira lo demás).
import { NavigationContext } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

function useScreenFocused() {
  const navigation = useContext(NavigationContext);
  const [enfocada, setEnfocada] = useState(() => navigation?.isFocused?.() ?? true);

  useEffect(() => {
    if (!navigation) return undefined;
    const quitarFoco = navigation.addListener('focus', () => setEnfocada(true));
    const quitarBlur = navigation.addListener('blur', () => setEnfocada(false));
    return () => {
      quitarFoco();
      quitarBlur();
    };
  }, [navigation]);

  return enfocada;
}

function useAppActive() {
  const [activa, setActiva] = useState(() => AppState.currentState !== 'background');

  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (estado) =>
      setActiva(estado !== 'background'),
    );
    return () => suscripcion.remove();
  }, []);

  return activa;
}

/** @returns {boolean} true si se pueden reproducir animaciones en bucle. */
export function useAnimationsActive() {
  const reduceMotion = useReducedMotion();
  const enfocada = useScreenFocused();
  const appActiva = useAppActive();
  return !reduceMotion && enfocada && appActiva;
}
