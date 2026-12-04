import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { USE_MOCK } from '../config/apiConfig';
import { fallBackToSystemFonts } from '../config/theme';
import { wakeUpServer } from '../shared/services/apiClient';
import { FONT_SOURCES } from './fonts';

// El splash nativo queda visible hasta que las fuentes estén listas (o fallen).
SplashScreen.preventAutoHideAsync().catch(() => {});

// Despierta el servidor (puede tardar hasta un minuto) mientras se cargan las fuentes
// y se muestra la sesión guardada.
if (!USE_MOCK) wakeUpServer();

export default function App() {
  const [fuentesCargadas, errorFuentes] = useFonts(FONT_SOURCES);
  const listo = fuentesCargadas || Boolean(errorFuentes);

  useEffect(() => {
    if (listo) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [listo]);

  if (!listo) {
    return null;
  }

  if (errorFuentes) {
    // Sin fuentes personalizadas la app sigue funcionando con las del sistema.
    fallBackToSystemFonts();
  }

  // Se carga recién aquí para que todas las pantallas creen sus estilos con las
  // fuentes ya resueltas (las personalizadas o, si fallaron, las del sistema).
  const AppContent = require('./AppContent').default;
  return <AppContent />;
}
