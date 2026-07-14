import { Redirect } from 'expo-router';
import type { PropsWithChildren } from 'react';

import { ROTA_INICIAL, ROTA_LOGIN } from '@/constants/rotas';
import { useAuthStore } from '@/stores/authStore';
import type { TipoUsuario } from '@/types';

interface GuardaDeRotaProps extends PropsWithChildren {
  /** Papéis que podem acessar este grupo de rotas. */
  permitidos: TipoUsuario[];
}

/**
 * Controle de acesso por papel (RBAC).
 *
 * Envolve o layout de cada grupo de rotas, de modo que a proteção acontece uma
 * vez por ÁREA, e não tela a tela — impossível esquecer de proteger uma tela
 * nova: basta colocá-la dentro do grupo.
 *
 * Duas decisões diferentes:
 * - não autenticado  → vai para o login;
 * - autenticado, mas sem permissão (ex.: cliente tentando abrir /admin)
 *   → vai para a HOME DO PRÓPRIO PAPEL, não para o login. Deslogar alguém
 *     porque errou de rota seria hostil.
 *
 * `<Redirect>` substitui a rota no histórico em vez de empilhar — o botão
 * "voltar" não traz o usuário de volta à tela proibida.
 */
export function GuardaDeRota({ permitidos, children }: GuardaDeRotaProps) {
  const usuario = useAuthStore((estado) => estado.usuario);

  if (!usuario) return <Redirect href={ROTA_LOGIN} />;

  if (!permitidos.includes(usuario.tipo)) {
    return <Redirect href={ROTA_INICIAL[usuario.tipo]} />;
  }

  return <>{children}</>;
}
