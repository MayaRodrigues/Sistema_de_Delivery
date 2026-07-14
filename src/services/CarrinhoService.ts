import { REGRAS_PEDIDO } from '@/constants/pedido';
import { TipoDesconto, type Cupom, type ItemCarrinho } from '@/types';

export interface ResumoCarrinho {
  subtotal: number;
  taxaEntrega: number;
  desconto: number;
  total: number;
  /** `true` quando o subtotal atingiu o valor de frete grátis. */
  freteGratis: boolean;
}

/**
 * Arredonda para 2 casas.
 *
 * Necessário porque `0.1 + 0.2 === 0.30000000000000004` em ponto flutuante.
 * Sem isso, um total de "R$ 89,99999999" chegaria ao banco e à tela.
 */
function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}

/**
 * Cálculo do carrinho — RN-03.
 *
 * Funções PURAS, sem banco e sem React: dados entram, números saem. É o coração
 * financeiro do app e, por ser puro, é 100% testável sem emulador.
 *
 * A mesma função calcula o resumo exibido no carrinho e os valores gravados no
 * pedido (Fase 6B) — o que o cliente vê é, por construção, o que ele paga.
 */
export const CarrinhoService = {
  calcularSubtotal(itens: ItemCarrinho[]): number {
    const soma = itens.reduce((total, item) => total + item.precoUnitario * item.quantidade, 0);
    return arredondar(soma);
  },

  /**
   * Taxa de entrega: fixa, e gratuita acima do valor mínimo.
   * Carrinho vazio não tem frete (evita exibir "R$ 7,90" num carrinho zerado).
   */
  calcularTaxaEntrega(subtotal: number): number {
    if (subtotal <= 0) return 0;
    if (subtotal >= REGRAS_PEDIDO.FRETE_GRATIS_ACIMA_DE) return 0;

    return REGRAS_PEDIDO.TAXA_ENTREGA;
  },

  /**
   * Desconto do cupom. Percentual incide sobre o subtotal (nunca sobre a taxa
   * de entrega — descontar o frete seria dar desconto duas vezes quando ele já
   * é grátis). O desconto fixo é limitado ao subtotal, senão um cupom de R$ 5
   * num carrinho de R$ 4 geraria total negativo.
   */
  calcularDesconto(subtotal: number, cupom: Cupom | null): number {
    if (!cupom || subtotal <= 0) return 0;

    const desconto =
      cupom.tipoDesconto === TipoDesconto.PERCENTUAL
        ? subtotal * (cupom.desconto / 100)
        : Math.min(cupom.desconto, subtotal);

    return arredondar(desconto);
  },

  /** Monta o resumo completo. `total` nunca é negativo (CHECK do banco também exige). */
  calcularResumo(itens: ItemCarrinho[], cupom: Cupom | null): ResumoCarrinho {
    const subtotal = this.calcularSubtotal(itens);
    const taxaEntrega = this.calcularTaxaEntrega(subtotal);
    const desconto = this.calcularDesconto(subtotal, cupom);
    const total = Math.max(0, arredondar(subtotal + taxaEntrega - desconto));

    return {
      subtotal,
      taxaEntrega,
      desconto,
      total,
      freteGratis: subtotal >= REGRAS_PEDIDO.FRETE_GRATIS_ACIMA_DE && subtotal > 0,
    };
  },

  /** Quanto falta para o frete grátis (0 se já atingiu). Usado no aviso da home. */
  faltaParaFreteGratis(subtotal: number): number {
    const falta = REGRAS_PEDIDO.FRETE_GRATIS_ACIMA_DE - subtotal;
    return falta > 0 ? arredondar(falta) : 0;
  },
};
