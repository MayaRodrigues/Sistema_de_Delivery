import { StatusPedido, TipoUsuario } from '@/types';

/**
 * Máquina de estados do pedido — RN-05, RN-06 e RN-07.
 *
 * Fonte única da verdade das transições. Está num arquivo próprio (e não dentro
 * do PedidoService) por dois motivos: é conhecimento de DOMÍNIO puro, e as telas
 * da cozinha e do entregador precisam consultá-lo para saber qual botão
 * mostrar — sem duplicar a regra em cada tela.
 *
 *   PENDENTE → CONFIRMADO → EM_PREPARO → PRONTO → SAIU_PARA_ENTREGA → ENTREGUE
 *      └────────────┴────────────┴─────────┴──→ CANCELADO
 *
 * ENTREGUE e CANCELADO são estados finais (RN-07).
 */
export const TRANSICOES: Record<StatusPedido, StatusPedido[]> = {
  PENDENTE: [StatusPedido.CONFIRMADO, StatusPedido.CANCELADO],
  CONFIRMADO: [StatusPedido.EM_PREPARO, StatusPedido.CANCELADO],
  EM_PREPARO: [StatusPedido.PRONTO, StatusPedido.CANCELADO],
  PRONTO: [StatusPedido.SAIU_PARA_ENTREGA, StatusPedido.CANCELADO],
  SAIU_PARA_ENTREGA: [StatusPedido.ENTREGUE],
  ENTREGUE: [],
  CANCELADO: [],
};

/**
 * Quais status cada papel pode APLICAR.
 *
 * Repare que a cozinha não consegue "Entregue" e o entregador não consegue
 * "Em preparo": mesmo que alguém forjasse a chamada, o serviço recusaria.
 */
export const STATUS_PERMITIDOS_POR_PAPEL: Record<TipoUsuario, StatusPedido[]> = {
  [TipoUsuario.CLIENTE]: [StatusPedido.CANCELADO],
  [TipoUsuario.COZINHA]: [
    StatusPedido.CONFIRMADO,
    StatusPedido.EM_PREPARO,
    StatusPedido.PRONTO,
    StatusPedido.SAIU_PARA_ENTREGA,
  ],
  [TipoUsuario.ENTREGADOR]: [StatusPedido.SAIU_PARA_ENTREGA, StatusPedido.ENTREGUE],
  // O admin é o único que pode cancelar em qualquer etapa (exceto ENTREGUE, que
  // as TRANSICOES já bloqueiam para todos).
  [TipoUsuario.ADMIN]: Object.values(StatusPedido),
};

/**
 * O cliente só cancela ANTES de a comida começar a ser feita.
 * Depois de EM_PREPARO, o restaurante já teve custo — cancelar vira decisão do
 * admin, não do app.
 */
export const CANCELAMENTO_CLIENTE_PERMITIDO: StatusPedido[] = [
  StatusPedido.PENDENTE,
  StatusPedido.CONFIRMADO,
];

export function podeTransicionar(de: StatusPedido, para: StatusPedido): boolean {
  return TRANSICOES[de].includes(para);
}

/** Próximo status "natural" (ignora o cancelamento) — usado nos botões de ação. */
export function proximoStatus(atual: StatusPedido): StatusPedido | null {
  const proximos = TRANSICOES[atual].filter((status) => status !== StatusPedido.CANCELADO);
  return proximos[0] ?? null;
}

/** Etapas exibidas na linha do tempo de acompanhamento (o caminho feliz). */
export const FLUXO_ACOMPANHAMENTO: StatusPedido[] = [
  StatusPedido.PENDENTE,
  StatusPedido.CONFIRMADO,
  StatusPedido.EM_PREPARO,
  StatusPedido.PRONTO,
  StatusPedido.SAIU_PARA_ENTREGA,
  StatusPedido.ENTREGUE,
];
