import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ROLES } from '../config/roles';
import { colors, fonts, layout, spacing, typography } from '../config/theme';
import { useAuth } from '../features/auth';
import { EnglishNavigator, FULL_SCREEN_ROUTES, GlossaryScreen } from '../features/lessons';
import { ProfileScreen } from '../features/profile';
import { TeacherNavigator } from '../features/teacher-dashboard';
import { headerOptions } from './screenOptions';
import { MAIN_TABS } from './tabRoutes';

const Tab = createBottomTabNavigator();

// Alto de la barra sin contar la zona segura inferior.
const TAB_BAR_HEIGHT = layout.minTouchSize + spacing.md;
const ICON_SIZE = typography.title;

// Ícono relleno si la pestaña está activa y de contorno si no.
function tabIcon(name) {
  return function TabIcon({ focused, color }) {
    return <Ionicons name={focused ? name : `${name}-outline`} size={ICON_SIZE} color={color} />;
  };
}

// Barra inferior de la app autenticada.
// - Estudiante: Galaxy · Glossary · Profile.
// - Docente:    Dashboard · Profile.
// Un rol no puede llegar a las pestañas del otro: no se registran en su navegador.
export default function MainTabNavigator() {
  const { rol } = useAuth();
  const insets = useSafeAreaInsets();
  const esDocente = rol === ROLES.DOCENTE;

  // Barra espacial: superficie oscura con borde suave; activa en dorado (10:1 aprox.)
  // e inactiva en texto secundario (6.9:1).
  const tabBarStyle = {
    height: TAB_BAR_HEIGHT + insets.bottom,
    paddingBottom: insets.bottom,
    backgroundColor: colors.surfaceAlt,
    borderTopColor: colors.border,
    borderTopWidth: layout.borderWidth,
  };

  return (
    <Tab.Navigator
      initialRouteName={esDocente ? MAIN_TABS.PANEL : MAIN_TABS.LEARN}
      backBehavior="history"
      screenOptions={{
        ...headerOptions,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontFamily: fonts.heading,
          fontSize: typography.body,
        },
        tabBarItemStyle: { minHeight: layout.minTouchSize, paddingVertical: spacing.xs },
        tabBarStyle,
      }}
    >
      {esDocente ? (
        // Pestañas exclusivas del docente.
        <Tab.Screen
          name={MAIN_TABS.PANEL}
          component={TeacherNavigator}
          options={{
            title: 'Dashboard',
            // El stack del panel trae sus propias cabeceras.
            headerShown: false,
            tabBarIcon: tabIcon('stats-chart'),
            tabBarAccessibilityLabel: 'Progress dashboard',
          }}
        />
      ) : (
        // Pestañas exclusivas del estudiante.
        <>
          <Tab.Screen
            name={MAIN_TABS.LEARN}
            component={EnglishNavigator}
            options={({ route }) => ({
              title: 'Galaxy',
              // El stack de Inglés trae sus propias cabeceras.
              headerShown: false,
              tabBarIcon: tabIcon('planet'),
              tabBarAccessibilityLabel: 'Galaxy: your English planets',
              // En el detalle de lección y en el cuestionario la barra se oculta para
              // usar toda la pantalla.
              tabBarStyle: FULL_SCREEN_ROUTES.includes(getFocusedRouteNameFromRoute(route))
                ? { display: 'none' }
                : tabBarStyle,
            })}
          />
          <Tab.Screen
            name={MAIN_TABS.GLOSSARY}
            component={GlossaryScreen}
            options={{
              title: 'Glossary',
              tabBarIcon: tabIcon('search'),
              tabBarAccessibilityLabel: 'Glossary',
            }}
          />
        </>
      )}
      <Tab.Screen
        name={MAIN_TABS.PROFILE}
        component={ProfileScreen}
        options={{
          title: 'Profile',
          headerTitle: 'My profile',
          tabBarIcon: tabIcon('person'),
          tabBarAccessibilityLabel: 'My profile and log out',
        }}
      />
    </Tab.Navigator>
  );
}
