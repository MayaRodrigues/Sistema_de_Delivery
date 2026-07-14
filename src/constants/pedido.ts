/**
 * Parâmetros de negócio do pedido.
 *
 * Centralizados aqui porque são valores que o dono do restaurante muda com
 * frequência. Espalhados pelas telas, uma promoção de frete viraria caça ao
 * número mágico; aqui, é uma linha.
 */
export const REGRAS_PEDIDO = {
  /** Taxa de entrega padrão, em reais. */
  TAXA_ENTREGA: 7.9,
  /** Acima deste subtotal, a entrega é gratuita. */
  FRETE_GRATIS_ACIMA_DE: 80,
  /** Quantidade máxima por item (o CHECK do banco também limita > 0). */
  QUANTIDADE_MAXIMA_ITEM: 99,
} as const;
