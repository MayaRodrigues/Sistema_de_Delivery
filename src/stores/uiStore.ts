import { create } from 'zustand';

export type TipoToast = 'sucesso' | 'erro' | 'info';

export interface Toast {
  mensagem: string;
  tipo: TipoToast;
}

export interface OpcoesConfirmacao {
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  /** Pinta o botão de confirmação de vermelho (exclusões, cancelamentos). */
  destrutivo?: boolean;
}

interface ConfirmacaoAtiva extends OpcoesConfirmacao {
  /** `resolve` da Promise devolvida por `confirmar()`. */
  resolver: (confirmado: boolean) => void;
}

interface UIStore {
  toast: Toast | null;
  mostrarToast: (mensagem: string, tipo?: TipoToast) => void;
  esconderToast: () => void;

  confirmacao: ConfirmacaoAtiva | null;
  confirmar: (opcoes: OpcoesConfirmacao) => Promise<boolean>;
  responderConfirmacao: (confirmado: boolean) => void;
}

/**
 * Estado de UI global: toasts e diálogos de confirmação.
 *
 * Centralizar aqui evita repetir `useState` + `<Snackbar>` + `<Dialog>` em cada
 * uma das ~15 telas do app.
 *
 * O `confirmar()` devolve uma Promise, o que permite escrever a confirmação de
 * forma linear:
 *
 *     if (await confirmar({ titulo: 'Remover item?', ... })) {
 *       await removerItem();
 *     }
 *
 * O truque: guardamos o `resolve` da Promise no estado. O diálogo renderizado
 * pelo ConfirmDialogHost chama `responderConfirmacao(true|false)`, que executa
 * esse `resolve` — e o `await` lá em cima destrava com a resposta do usuário.
 */
export const useUIStore = create<UIStore>((set, get) => ({
  toast: null,

  mostrarToast: (mensagem, tipo = 'info') => set({ toast: { mensagem, tipo } }),
  esconderToast: () => set({ toast: null }),

  confirmacao: null,

  confirmar: (opcoes) =>
    new Promise<boolean>((resolve) => {
      set({ confirmacao: { ...opcoes, resolver: resolve } });
    }),

  responderConfirmacao: (confirmado) => {
    const { confirmacao } = get();
    // Fecha o diálogo ANTES de resolver: se o callback abrir outro diálogo
    // (ex.: um toast de sucesso após excluir), o estado já está limpo.
    set({ confirmacao: null });
    confirmacao?.resolver(confirmado);
  },
}));

/** Atalho para telas: `const mostrarToast = useToast();` */
export const useToast = () => useUIStore((estado) => estado.mostrarToast);

/** Atalho para telas: `const confirmar = useConfirmar();` */
export const useConfirmar = () => useUIStore((estado) => estado.confirmar);
