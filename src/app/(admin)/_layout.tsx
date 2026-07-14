import { Stack } from 'expo-router';

import { GuardaDeRota } from '@/components/GuardaDeRota';
import { TipoUsuario } from '@/types';

/** Área administrativa — dashboard e CRUDs (Fase 7). */
export default function AdminLayout() {
  return (
    <GuardaDeRota permitidos={[TipoUsuario.ADMIN]}>
      <Stack screenOptions={{ headerShown: false }} />
    </GuardaDeRota>
  );
}
