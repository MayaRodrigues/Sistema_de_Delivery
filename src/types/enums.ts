/**
 * Enums do domínio.
 *
 * Os valores aqui são EXATAMENTE os mesmos usados nas `CHECK constraints` das
 * migrations. Banco e aplicação compartilham o mesmo vocabulário: se um valor
 * inválido escapar da camada de serviço, o SQLite rejeita a escrita.
 *
 * Padrão `objeto as const + type` (em vez de `enum` do TS): gera união de
 * strings literais, funciona em runtime para iterar/validar e não produz o
 * código extra que o `enum` do TypeScript emite.
 */

export const TipoUsuario = {
  CLIENTE: 'cliente',
  COZINHA: 'cozinha',
  ENTREGADOR: 'entregador',
  ADMIN: 'admin',
} as const;
export type TipoUsuario = (typeof TipoUsuario)[keyof typeof TipoUsuario];

export const StatusPedido = {
  PENDENTE: 'PENDENTE',
  CONFIRMADO: 'CONFIRMADO',
  EM_PREPARO: 'EM_PREPARO',
  PRONTO: 'PRONTO',
  SAIU_PARA_ENTREGA: 'SAIU_PARA_ENTREGA',
  ENTREGUE: 'ENTREGUE',
  CANCELADO: 'CANCELADO',
} as const;
export type StatusPedido = (typeof StatusPedido)[keyof typeof StatusPedido];

export const StatusEntrega = {
  AGUARDANDO: 'AGUARDANDO',
  SAIU_PARA_ENTREGA: 'SAIU_PARA_ENTREGA',
  ENTREGUE: 'ENTREGUE',
} as const;
export type StatusEntrega = (typeof StatusEntrega)[keyof typeof StatusEntrega];

export const FormaPagamento = {
  DINHEIRO: 'dinheiro',
  PIX: 'pix',
  CARTAO_CREDITO: 'cartao_credito',
  CARTAO_DEBITO: 'cartao_debito',
} as const;
export type FormaPagamento = (typeof FormaPagamento)[keyof typeof FormaPagamento];

/** Um cupom pode dar um percentual (10%) ou um valor fixo (R$ 10,00). */
export const TipoDesconto = {
  PERCENTUAL: 'percentual',
  FIXO: 'fixo',
} as const;
export type TipoDesconto = (typeof TipoDesconto)[keyof typeof TipoDesconto];

/** Rótulos exibidos na UI — a UI nunca mostra o valor cru do banco. */
export const StatusPedidoLabel: Record<StatusPedido, string> = {
  PENDENTE: 'Pendente',
  CONFIRMADO: 'Confirmado',
  EM_PREPARO: 'Em preparo',
  PRONTO: 'Pronto',
  SAIU_PARA_ENTREGA: 'Saiu para entrega',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
};

export const FormaPagamentoLabel: Record<FormaPagamento, string> = {
  dinheiro: 'Dinheiro',
  pix: 'PIX',
  cartao_credito: 'Cartão de crédito',
  cartao_debito: 'Cartão de débito',
};
