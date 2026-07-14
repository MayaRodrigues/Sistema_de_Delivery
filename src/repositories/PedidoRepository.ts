import type { SQLiteDatabase } from 'expo-sqlite';

import {
  StatusEntrega,
  type Avaliacao,
  type Entrega,
  type PedidoDetalhado,
  type PedidoItemDetalhado,
  type PedidoListado,
  type StatusPedido,
} from '@/types';

import type { CriarPedidoDTO, IPedidoRepository, NovaAvaliacaoDTO } from './IPedidoRepository';

/** Colunas do pedido, com os aliases camelCase. */
const COLUNAS_PEDIDO = `
  p.id,
  p.cliente_id        AS clienteId,
  p.endereco_id       AS enderecoId,
  p.cupom_id          AS cupomId,
  p.status,
  p.subtotal,
  p.taxa_entrega      AS taxaEntrega,
  p.desconto,
  p.total,
  p.forma_pagamento   AS formaPagamento,
  p.endereco_snapshot AS enderecoSnapshot,
  p.data
`;

export class PedidoRepository implements IPedidoRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  /**
   * Criação ATÔMICA do pedido.
   *
   * `withTransactionAsync` envolve as três escritas (pedido, itens, entrega).
   * Se qualquer INSERT falhar — um CHECK violado, o app ser morto pelo sistema
   * no meio da operação — o SQLite faz ROLLBACK de tudo. É o que garante a
   * RN-02 (pedido sempre tem ≥ 1 item) mesmo diante de falha: nunca sobra um
   * pedido órfão no banco.
   *
   * A entrega já nasce junto, com status AGUARDANDO e sem entregador: é a
   * "vaga" que um entregador assume na Fase 9.
   */
  async criar(dados: CriarPedidoDTO): Promise<number> {
    let pedidoId = 0;

    await this.db.withTransactionAsync(async () => {
      const { lastInsertRowId } = await this.db.runAsync(
        `INSERT INTO pedidos (cliente_id, endereco_id, cupom_id, status, subtotal, taxa_entrega,
                              desconto, total, forma_pagamento, endereco_snapshot)
         VALUES (?, ?, ?, 'PENDENTE', ?, ?, ?, ?, ?, ?)`,
        [
          dados.clienteId,
          dados.enderecoId,
          dados.cupomId,
          dados.subtotal,
          dados.taxaEntrega,
          dados.desconto,
          dados.total,
          dados.formaPagamento,
          dados.enderecoSnapshot,
        ],
      );

      pedidoId = lastInsertRowId;

      for (const item of dados.itens) {
        await this.db.runAsync(
          `INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario, observacao)
           VALUES (?, ?, ?, ?, ?)`,
          [pedidoId, item.produtoId, item.quantidade, item.precoUnitario, item.observacao],
        );
      }

      await this.db.runAsync(`INSERT INTO entregas (pedido_id, status) VALUES (?, ?)`, [
        pedidoId,
        StatusEntrega.AGUARDANDO,
      ]);
    });

    return pedidoId;
  }

  async buscarPorId(id: number): Promise<PedidoDetalhado | null> {
    const pedido = await this.db.getFirstAsync<
      Omit<PedidoDetalhado, 'itens' | 'avaliacao'> & { entregadorNome: string | null }
    >(
      `SELECT ${COLUNAS_PEDIDO},
              cli.nome AS clienteNome,
              ent.nome AS entregadorNome
         FROM pedidos p
         INNER JOIN usuarios cli ON cli.id = p.cliente_id
         LEFT JOIN entregas e ON e.pedido_id = p.id
         LEFT JOIN usuarios ent ON ent.id = e.entregador_id
        WHERE p.id = ?`,
      [id],
    );

    if (!pedido) return null;

    const itens = await this.db.getAllAsync<PedidoItemDetalhado>(
      `SELECT pi.id,
              pi.pedido_id      AS pedidoId,
              pi.produto_id     AS produtoId,
              pi.quantidade,
              pi.preco_unitario AS precoUnitario,
              pi.observacao,
              pr.nome           AS produtoNome,
              pr.imagem         AS produtoImagem,
              c.icone           AS categoriaIcone
         FROM pedido_itens pi
         INNER JOIN produtos pr ON pr.id = pi.produto_id
         INNER JOIN categorias c ON c.id = pr.categoria_id
        WHERE pi.pedido_id = ?
        ORDER BY pi.id`,
      [id],
    );

    const avaliacao = await this.db.getFirstAsync<Avaliacao>(
      `SELECT id, pedido_id AS pedidoId, nota_pedido AS notaPedido,
              nota_entregador AS notaEntregador, comentario, created_at AS createdAt
         FROM avaliacoes
        WHERE pedido_id = ?`,
      [id],
    );

    return { ...pedido, itens, avaliacao };
  }

  async listarPorCliente(clienteId: number): Promise<PedidoListado[]> {
    return this.db.getAllAsync<PedidoListado>(
      `SELECT ${COLUNAS_PEDIDO},
              (SELECT COALESCE(SUM(pi.quantidade), 0)
                 FROM pedido_itens pi WHERE pi.pedido_id = p.id) AS totalItens,
              EXISTS(SELECT 1 FROM avaliacoes a WHERE a.pedido_id = p.id) AS avaliado
         FROM pedidos p
        WHERE p.cliente_id = ?
        ORDER BY p.data DESC`,
      [clienteId],
    );
  }

  async listarPorStatus(status: StatusPedido[] | null): Promise<PedidoListado[]> {
    // Placeholders gerados a partir do TAMANHO do array (nunca dos valores):
    // os dados seguem vinculados, então não há espaço para injeção.
    const filtro = status?.length ? `WHERE p.status IN (${status.map(() => '?').join(', ')})` : '';

    return this.db.getAllAsync<PedidoListado>(
      `SELECT ${COLUNAS_PEDIDO},
              (SELECT COALESCE(SUM(pi.quantidade), 0)
                 FROM pedido_itens pi WHERE pi.pedido_id = p.id) AS totalItens,
              EXISTS(SELECT 1 FROM avaliacoes a WHERE a.pedido_id = p.id) AS avaliado
         FROM pedidos p
        ${filtro}
        ORDER BY p.data ASC`,
      status ?? [],
    );
  }

  async atualizarStatus(id: number, status: StatusPedido): Promise<void> {
    await this.db.runAsync(
      `UPDATE pedidos SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [status, id],
    );
  }

  async buscarEntrega(pedidoId: number): Promise<Entrega | null> {
    return this.db.getFirstAsync<Entrega>(
      `SELECT id, pedido_id AS pedidoId, entregador_id AS entregadorId, status,
              data_saida AS dataSaida, data_entrega AS dataEntrega
         FROM entregas
        WHERE pedido_id = ?`,
      [pedidoId],
    );
  }

  async atualizarEntrega(
    pedidoId: number,
    dados: { entregadorId?: number; status: Entrega['status'] },
  ): Promise<void> {
    // As datas são carimbadas pelo BANCO conforme o status: a hora da saída e da
    // entrega não pode depender do relógio do celular do entregador.
    await this.db.runAsync(
      `UPDATE entregas
          SET entregador_id = COALESCE(?, entregador_id),
              status        = ?,
              data_saida    = CASE WHEN ? = 'SAIU_PARA_ENTREGA' THEN CURRENT_TIMESTAMP
                                   ELSE data_saida END,
              data_entrega  = CASE WHEN ? = 'ENTREGUE' THEN CURRENT_TIMESTAMP
                                   ELSE data_entrega END,
              updated_at    = CURRENT_TIMESTAMP
        WHERE pedido_id = ?`,
      [dados.entregadorId ?? null, dados.status, dados.status, dados.status, pedidoId],
    );
  }

  async criarAvaliacao(dados: NovaAvaliacaoDTO): Promise<Avaliacao> {
    const { lastInsertRowId } = await this.db.runAsync(
      `INSERT INTO avaliacoes (pedido_id, nota_pedido, nota_entregador, comentario)
       VALUES (?, ?, ?, ?)`,
      [dados.pedidoId, dados.notaPedido, dados.notaEntregador, dados.comentario],
    );

    const avaliacao = await this.db.getFirstAsync<Avaliacao>(
      `SELECT id, pedido_id AS pedidoId, nota_pedido AS notaPedido,
              nota_entregador AS notaEntregador, comentario, created_at AS createdAt
         FROM avaliacoes
        WHERE id = ?`,
      [lastInsertRowId],
    );

    if (!avaliacao) throw new Error('Falha ao recuperar a avaliação recém-criada.');
    return avaliacao;
  }
}
