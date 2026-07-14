import type { Href } from 'expo-router';

import { TipoUsuario } from '@/types';

/**
 * Rota inicial de cada papel.
 *
 * Fonte única do roteamento por papel: usada na splash (após restaurar a
 * sessão), no login (após autenticar) e no GuardaDeRota (ao barrar um acesso
 * indevido). Como é um `Record<TipoUsuario, Href>`, criar um novo tipo de
 * usuário sem definir sua rota inicial vira erro de compilação.
 *
 * As rotas são qualificadas pelo grupo — `/(cliente)/pedidos` e
 * `/(cozinha)/pedidos` são telas diferentes com o mesmo nome de segmento.
 */
export const ROTA_INICIAL: Record<TipoUsuario, Href> = {
  [TipoUsuario.CLIENTE]: '/(cliente)/(tabs)/home',
  [TipoUsuario.COZINHA]: '/(cozinha)/pedidos',
  [TipoUsuario.ENTREGADOR]: '/(entregador)/entregas',
  [TipoUsuario.ADMIN]: '/(admin)/dashboard',
};

export const ROTA_LOGIN: Href = '/(auth)/login';
