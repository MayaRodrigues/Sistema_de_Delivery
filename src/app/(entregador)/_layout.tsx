import { Stack } from 'expo-router';

import { GuardaDeRota } from '@/components/GuardaDeRota';
import { TipoUsuario } from '@/types';

/** Área do entregador — entregas atribuídas a ele (Fase 9). */
export default function EntregadorLayout() {
  return (
    <GuardaDeRota permitidos={[TipoUsuario.ENTREGADOR]}>
      <Stack screenOptions={{ headerShown: false }} />
    </GuardaDeRota>
  );
}
