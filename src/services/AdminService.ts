import type { SQLiteDatabase } from 'expo-sqlite';

import { PedidoRepository } from '@/repositories/PedidoRepository';
import type { PedidoListado } from '@/types';
import { formatarMoeda } from '@/utils/format';

/**
 * Métricas do dashboard administrativo.
 */
export interface DashboardMetrics {
  pedidosHoje: number;
  faturamentoHoje: number;
  pedidosPendentes: number;
  produtosMaisVendidos: ProdutoMaisVendido[];
  pedidosRecentes: PedidoListado[];
}

/**
 * Produto com quantidade vendida.
 */
export interface ProdutoMaisVendido {
  id: number;
  nome: string;
  quantidadeVendida: number;
  totalVendido: number;
}

/**
 * Serviço para operações administrativas e cálculo de métricas.
 *
 * Concentra queries analíticas que não pertencem a nenhum repositório
 * específico (são agregações de múltiplas tabelas).
 */
export class AdminService {
  private pedidoRepo: PedidoRepository;
  private db: SQLiteDatabase;

  constructor(db: SQLiteDatabase, pedidoRepo?: PedidoRepository) {
    this.db = db;
    this.pedidoRepo = pedidoRepo ?? new PedidoRepository(db);
  }

  /**
   * Busca todas as métricas do dashboard em uma única chamada.
   */
  async buscarMetricas(): Promise<DashboardMetrics> {
    const [pedidosHoje, faturamentoHoje, pedidosPendentes, produtosMaisVendidos, pedidosRecentes] =
      await Promise.all([
        this.contarPedidosHoje(),
        this.calcularFaturamentoHoje(),
        this.contarPedidosPendentes(),
        this.buscarProdutosMaisVendidos(),
        this.buscarPedidosRecentes(),
      ]);

    return {
      pedidosHoje,
      faturamentoHoje,
      pedidosPendentes,
      produtosMaisVendidos,
      pedidosRecentes,
    };
  }

  /**
   * Conta pedidos feitos hoje.
   */
  private async contarPedidosHoje(): Promise<number> {
    const resultado = await this.db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) AS count
       FROM pedidos
       WHERE DATE(data) = DATE('now', 'localtime')`,
    );
    return resultado?.count ?? 0;
  }

  /**
   * Calcula faturamento total de hoje.
   */
  private async calcularFaturamentoHoje(): Promise<number> {
    const resultado = await this.db.getFirstAsync<{ total: number }>(
      `SELECT COALESCE(SUM(total), 0) AS total
       FROM pedidos
       WHERE DATE(data) = DATE('now', 'localtime')
         AND status != 'CANCELADO'`,
    );
    return resultado?.total ?? 0;
  }

  /**
   * Conta pedidos pendentes de confirmação.
   */
  private async contarPedidosPendentes(): Promise<number> {
    const pedidos = await this.pedidoRepo.listarPorStatus(['PENDENTE']);
    return pedidos.length;
  }

  /**
   * Busca os 5 produtos mais vendidos (por quantidade).
   */
  private async buscarProdutosMaisVendidos(): Promise<ProdutoMaisVendido[]> {
    return this.db.getAllAsync<ProdutoMaisVendido>(
      `SELECT p.id,
              p.nome,
              SUM(pi.quantidade) AS quantidadeVendida,
              SUM(pi.quantidade * pi.preco_unitario) AS totalVendido
       FROM pedido_itens pi
       INNER JOIN produtos p ON p.id = pi.produto_id
       INNER JOIN pedidos ped ON ped.id = pi.pedido_id
       WHERE ped.status != 'CANCELADO'
       GROUP BY p.id, p.nome
       ORDER BY quantidadeVendida DESC
       LIMIT 5`,
    );
  }

  /**
   * Busca os 10 pedidos mais recentes.
   */
  private async buscarPedidosRecentes(): Promise<PedidoListado[]> {
    return this.pedidoRepo.listarPorStatus(null);
  }
}

/**
 * Formata métricas para exibição na UI.
 */
export function formatarMetricas(metricas: DashboardMetrics) {
  return {
    ...metricas,
    faturamentoHojeFormatado: formatarMoeda(metricas.faturamentoHoje),
    produtosMaisVendidos: metricas.produtosMaisVendidos.map((p) => ({
      ...p,
      totalVendidoFormatado: formatarMoeda(p.totalVendido),
    })),
  };
}
