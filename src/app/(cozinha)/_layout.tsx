import { Stack } from 'expo-router';

import { GuardaDeRota } from '@/components/GuardaDeRota';
import { TipoUsuario } from '@/types';

/** Área da cozinha — fila de pedidos e evolução de status (Fase 8). */
export default function CozinhaLayout() {
  return (
    <GuardaDeRota permitidos={[TipoUsuario.COZINHA]}>
      <Stack screenOptions={{ headerShown: false }} />
    </GuardaDeRota>
  );
}
