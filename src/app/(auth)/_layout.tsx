import { Redirect, Stack } from 'expo-router';

import { ROTA_INICIAL } from '@/constants/rotas';
import { useAuthStore } from '@/stores/authStore';

/**
 * Layout do grupo de autenticação (login, cadastro, recuperação de senha).
 *
 * É o inverso do GuardaDeRota: aqui só entra quem NÃO está logado. Se um
 * usuário autenticado tentar abrir o login (por deep link ou voltando no
 * histórico), é devolvido à sua área.
 */
export default function AuthLayout() {
  const usuario = useAuthStore((estado) => estado.usuario);

  if (usuario) return <Redirect href={ROTA_INICIAL[usuario.tipo]} />;

  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />;
}
