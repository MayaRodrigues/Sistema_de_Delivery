import { create } from 'zustand';

import type { Usuario } from '@/types';
import { limparSessao, salvarSessao } from '@/utils/sessao';

interface AuthStore {
  /** Usuário logado, ou `null` se ninguém está autenticado. */
  usuario: Usuario | null;
  /** `false` até a sessão salva ser lida do Secure Store (evita piscar o login). */
  inicializado: boolean;

  /** Registra o login: persiste a sessão e coloca o usuário em memória. */
  entrar: (usuario: Usuario) => Promise<void>;
  /** Encerra a sessão: apaga do Secure Store e limpa a memória. */
  sair: () => Promise<void>;
  /** Reidrata o estado a partir da sessão salva (chamado só no bootstrap). */
  restaurar: (usuario: Usuario | null) => void;
  /** Reflete no estado uma alteração de perfil (usado na Fase 6). */
  atualizarUsuario: (usuario: Usuario) => void;
  /** Alias legado para compatibilidade com telas antigas. */
  definirUsuario: (usuario: Usuario) => void;
}

/**
 * Store de autenticação (Zustand).
 *
 * Por que Zustand e não Context API: o `usuario` é lido por praticamente toda
 * tela (guardas de rota, header, checkout). Com Context, qualquer mudança
 * re-renderizaria todos os consumidores; com Zustand, cada tela assina apenas a
 * fatia que usa — `useAuthStore((s) => s.usuario?.nome)` só re-renderiza quando
 * o nome muda.
 *
 * A store também é legível fora da árvore React (`useAuthStore.getState()`), o
 * que os guardas de rota aproveitam.
 */
export const useAuthStore = create<AuthStore>((set) => ({
  usuario: null,
  inicializado: false,

  entrar: async (usuario) => {
    // Persiste ANTES de atualizar o estado: se a escrita no Secure Store
    // falhar, o app não fica num limbo (logado na tela, deslogado no disco).
    await salvarSessao({ usuarioId: usuario.id, tipo: usuario.tipo });
    set({ usuario, inicializado: true });
  },

  sair: async () => {
    await limparSessao();
    set({ usuario: null });
  },

  restaurar: (usuario) => set({ usuario, inicializado: true }),

  atualizarUsuario: (usuario) => set({ usuario }),
  definirUsuario: (usuario) => set({ usuario }),
}));
