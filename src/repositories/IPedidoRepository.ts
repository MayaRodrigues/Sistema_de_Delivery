import type {
  Avaliacao,
  Entrega,
  FormaPagamento,
  PedidoDetalhado,
  PedidoListado,
  StatusPedido,
} from '@/types';

/** Item já resolvido pelo serviço (preço final congelado). */
export interface ItemPedidoDTO {
  produtoId: number;
  quantidade: number;
  precoUnitario: number;
  observacao: string | null;
}

export interface CriarPedidoDTO {
  clienteId: number;
  enderecoId: number | null;
  cupomId: number | null;
  enderecoSnapshot: string;
  formaPagamento: FormaPagamento;
  subtotal: number;
  taxaEntrega: number;
  desconto: number;
  total: number;
  itens: ItemPedidoDTO[];
}

export interface NovaAvaliacaoDTO {
  pedidoId: number;
  notaPedido: number;
  notaEntregador: number | null;
  comentario: string | null;
}

export interface IPedidoRepository {
  /** Cria pedido + itens + entrega ATOMICAMENTE. Retorna o id do pedido. */
  criar(dados: CriarPedidoDTO): Promise<number>;

  buscarPorId(id: number): Promise<PedidoDetalhado | null>;
  listarPorCliente(clienteId: number): Promise<PedidoListado[]>;
  /** Fila da cozinha / painel do admin. `null` = todos os status. */
  listarPorStatus(status: StatusPedido[] | null): Promise<PedidoListado[]>;

  atualizarStatus(id: number, status: StatusPedido): Promise<void>;

  buscarEntrega(pedidoId: number): Promise<Entrega | null>;
  /** Atribui o entregador e move a entrega junto com o pedido. */
  atualizarEntrega(
    pedidoId: number,
    dados: { entregadorId?: number; status: Entrega['status'] },
  ): Promise<void>;

  criarAvaliacao(dados: NovaAvaliacaoDTO): Promise<Avaliacao>;
}
