import { useEffect } from 'react';

import { ROLES } from '../config/roles';
import { useAuth } from '../features/auth';
import { prefetchStudentData } from '../features/lessons';
import { prefetchTeacherData } from '../features/teacher-dashboard';
import LoadingView from '../shared/components/LoadingView';
import MainTabNavigator from './MainTabNavigator';

const ROL_NO_RECONOCIDO = 'Unrecognized role';

// Navegador para usuarios con sesión: barra inferior con pestañas según el rol.
export default function AppNavigator() {
  const { rol, usuario, logout } = useAuth();
  const rolValido = rol === ROLES.ESTUDIANTE || rol === ROLES.DOCENTE;

  useEffect(() => {
    if (!rolValido) {
      // Cierra la sesión; el login mostrará el mensaje "Unrecognized role".
      logout(ROL_NO_RECONOCIDO);
    }
  }, [rolValido, logout]);

  // Precarga en segundo plano lo que cada rol ve primero, para que al tocar la pestaña
  // los datos ya estén (o se estén terminando de traer). Una vez por usuario.
  const usuarioId = usuario?.id;
  const cursos = usuario?.cursos;
  useEffect(() => {
    if (rol === ROLES.ESTUDIANTE) prefetchStudentData();
    if (rol === ROLES.DOCENTE) prefetchTeacherData(cursos);
    // Solo al cambiar de usuario o rol, no cada vez que se actualiza el perfil.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rol, usuarioId]);

  if (rolValido) return <MainTabNavigator />;
  return <LoadingView message={ROL_NO_RECONOCIDO} />;
}
