import { Redirect } from 'expo-router';

import { ROTA_INICIAL, ROTA_LOGIN } from '@/constants/rotas';
import { useAuthStore } from '@/stores/authStore';

/**
 * Rota de entrada (`/`) — apenas decide para onde ir.
 *
 * Quando este componente monta, o AuthBootstrap já garantiu que a sessão foi
 * lida: `usuario` é a verdade final, não um estado transitório. Cada papel cai
 * direto na sua área; quem não está logado vai para o login.
 */
export default function Index() {
  const usuario = useAuthStore((estado) => estado.usuario);

  if (!usuario) return <Redirect href={ROTA_LOGIN} />;

  return <Redirect href={ROTA_INICIAL[usuario.tipo]} />;
}
