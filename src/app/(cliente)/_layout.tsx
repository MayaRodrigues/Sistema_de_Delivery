import { Stack } from 'expo-router';

import { GuardaDeRota } from '@/components/GuardaDeRota';
import { TipoUsuario } from '@/types';

/**
 * Área do cliente.
 *
 * Estrutura: um Stack protegido contendo o grupo `(tabs)` (Cardápio, Pedidos e
 * Perfil) mais as telas que devem cobrir as abas — produto, carrinho e, na Fase
 * 6B, checkout. Carrinho como aba seria um erro de UX: ele é um FLUXO com
 * começo e fim, não um destino ao qual se volta.
 *
 * O guarda envolve tudo: qualquer tela criada aqui dentro nasce protegida.
 */
export default function ClienteLayout() {
  return (
    <GuardaDeRota permitidos={[TipoUsuario.CLIENTE]}>
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
    </GuardaDeRota>
  );
}
