// Dueño: Rubén. Stack del panel docente: cursos → dashboard del curso → detalle del estudiante.
// Se monta en la pestaña "Dashboard" (solo existe para el rol DOCENTE).
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { defaultScreenOptions } from '../../../navigation/screenOptions';
import StudentDetailScreen from '../screens/StudentDetailScreen';
import CourseDashboardScreen from '../screens/CourseDashboardScreen';
import TeacherDashboardScreen from '../screens/TeacherDashboardScreen';
import { TEACHER_ROUTES } from './routes';

const Stack = createNativeStackNavigator();

export default function TeacherNavigator() {
  return (
    <Stack.Navigator initialRouteName={TEACHER_ROUTES.COURSES} screenOptions={defaultScreenOptions}>
      <Stack.Screen
        name={TEACHER_ROUTES.COURSES}
        component={TeacherDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Stack.Screen
        name={TEACHER_ROUTES.STUDENTS}
        component={CourseDashboardScreen}
        options={({ route }) => ({ title: route.params?.cursoNombre ?? 'Students' })}
      />
      <Stack.Screen
        name={TEACHER_ROUTES.STUDENT_DETAIL}
        component={StudentDetailScreen}
        options={({ route }) => ({ title: route.params?.nombreCompleto ?? 'Student' })}
      />
    </Stack.Navigator>
  );
}
