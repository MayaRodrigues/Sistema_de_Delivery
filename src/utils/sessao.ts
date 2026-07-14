import * as SecureStore from 'expo-secure-store';

import { APP_CONFIG } from '@/constants/app';
import type { TipoUsuario } from '@/types';

/**
 * Sessão persistida.
 *
 * Guardamos apenas o ID e o tipo — o mínimo para reidratar o login. Os dados do
 * usuário são relidos do banco a cada abertura, então um perfil editado (ou uma
 * conta removida) reflete imediatamente, sem sessão "fantasma".
 *
 * NUNCA guardar senha, hash ou salt aqui.
 *
 * O Secure Store criptografa o valor usando o Keychain (iOS) / Keystore
 * (Android) — diferente do AsyncStorage, que grava em texto plano.
 */
export interface Sessao {
  usuarioId: number;
  tipo: TipoUsuario;
}

export async function salvarSessao(sessao: Sessao): Promise<void> {
  await SecureStore.setItemAsync(APP_CONFIG.sessionKey, JSON.stringify(sessao));
}

export async function lerSessao(): Promise<Sessao | null> {
  const bruto = await SecureStore.getItemAsync(APP_CONFIG.sessionKey);
  if (!bruto) return null;

  try {
    return JSON.parse(bruto) as Sessao;
  } catch {
    // Sessão corrompida (formato antigo, escrita interrompida): descarta e
    // trata como deslogado, em vez de derrubar o app na inicialização.
    await limparSessao();
    return null;
  }
}

export async function limparSessao(): Promise<void> {
  await SecureStore.deleteItemAsync(APP_CONFIG.sessionKey);
}
