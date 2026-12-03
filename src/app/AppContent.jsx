import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from '../features/auth';
import { navigationTheme } from '../navigation/navigationTheme';
import RootNavigator from '../navigation/RootNavigator';
import OfflineBanner from '../shared/components/OfflineBanner';

// Proveedores globales de la app: zona segura, sesión y navegación.
// OfflineBanner (T39) flota sobre todas las pantallas cuando no hay conexión.
export default function AppContent() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer theme={navigationTheme}>
          <RootNavigator />
        </NavigationContainer>
        <OfflineBanner />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
