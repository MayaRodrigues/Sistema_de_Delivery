import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { REGRAS_PEDIDO } from '@/constants/pedido';
import { CarrinhoService } from '@/services/CarrinhoService';
import type { ItemCarrinho } from '@/types';

/** Item sem o `id` — o store gera a identidade. */
export type NovoItemCarrinho = Omit<ItemCarrinho, 'id'>;

interface CartStore {
  itens: ItemCarrinho[];
  /** Código do cupom aplicado. Guardamos só o CÓDIGO, nunca o desconto calculado. */
  cupomCodigo: string | null;

  adicionar: (item: NovoItemCarrinho) => void;
  alterarQuantidade: (id: string, quantidade: number) => void;
  remover: (id: string) => void;
  limpar: () => void;
  aplicarCupom: (codigo: string | null) => void;
}

/**
 * Identidade do item no carrinho.
 *
 * Duas unidades do mesmo produto com observações diferentes ("sem cebola" e
 * "bem passado") são LINHAS distintas do pedido — a cozinha precisa disso. Já
 * duas adições idênticas devem somar quantidade em vez de duplicar a linha.
 * A chave `produtoId + observação` resolve os dois casos.
 */
function gerarId(produtoId: number, observacao: string | null): string {
  return `${produtoId}::${observacao?.trim().toLowerCase() ?? ''}`;
}

/**
 * Carrinho (Zustand + persistência).
 *
 * Persistido em AsyncStorage — e NÃO no Secure Store: carrinho não é dado
 * sensível, e o Secure Store tem limite de tamanho pequeno por chave.
 *
 * Só o CÓDIGO do cupom é persistido, jamais o valor do desconto. O desconto é
 * sempre recalculado a partir do banco: se o admin desativar o cupom enquanto o
 * carrinho está aberto, o cliente não leva um desconto que não existe mais.
 */
export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      itens: [],
      cupomCodigo: null,

      adicionar: (novoItem) =>
        set((estado) => {
          const id = gerarId(novoItem.produtoId, novoItem.observacao);
          const existente = estado.itens.find((item) => item.id === id);

          if (!existente) {
            return { itens: [...estado.itens, { ...novoItem, id }] };
          }

          // Já existe uma linha idêntica: soma as quantidades, respeitando o teto.
          const quantidade = Math.min(
            existente.quantidade + novoItem.quantidade,
            REGRAS_PEDIDO.QUANTIDADE_MAXIMA_ITEM,
          );

          return {
            itens: estado.itens.map((item) => (item.id === id ? { ...item, quantidade } : item)),
          };
        }),

      alterarQuantidade: (id, quantidade) =>
        set((estado) => ({
          // Quantidade < 1 seria rejeitada pelo CHECK do banco: ignoramos aqui.
          itens:
            quantidade < 1
              ? estado.itens
              : estado.itens.map((item) => (item.id === id ? { ...item, quantidade } : item)),
        })),

      remover: (id) => set((estado) => ({ itens: estado.itens.filter((item) => item.id !== id) })),

      // Limpar o carrinho também descarta o cupom: ele foi validado contra um
      // subtotal que não existe mais.
      limpar: () => set({ itens: [], cupomCodigo: null }),

      aplicarCupom: (codigo) => set({ cupomCodigo: codigo }),
    }),
    {
      name: 'sabor-express-carrinho',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/**
 * Seletores derivados.
 *
 * São hooks separados de propósito: `useQuantidadeTotal()` no badge do header
 * só re-renderiza quando o NÚMERO muda — mudar a observação de um item não
 * repinta o badge. É exatamente o ganho que o Context API não oferece.
 */
export const useQuantidadeTotal = () =>
  useCartStore((estado) => estado.itens.reduce((total, item) => total + item.quantidade, 0));

export const useSubtotal = () =>
  useCartStore((estado) => CarrinhoService.calcularSubtotal(estado.itens));

export const useCarrinhoVazio = () => useCartStore((estado) => estado.itens.length === 0);
