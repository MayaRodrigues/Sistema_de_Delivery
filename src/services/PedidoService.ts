import type { IEnderecoRepository } from '@/repositories/IEnderecoRepository';
import type { IPedidoRepository, ItemPedidoDTO } from '@/repositories/IPedidoRepository';
import {
  StatusEntrega,
  StatusPedido,
  StatusPedidoLabel,
  TipoUsuario,
  type Avaliacao,
  type FormaPagamento,
  type ItemCarrinho,
  type PedidoDetalhado,
  type PedidoListado,
  type Usuario,
} from '@/types';

import { CarrinhoService } from './CarrinhoService';
import type { CupomService } from './CupomService';
import {
  EnderecoObrigatorioError,
  PedidoJaAvaliadoError,
  PedidoNaoEncontradoError,
  PedidoNaoEntregueError,
  PedidoVazioError,
  SemPermissaoError,
  TransicaoInvalidaError,
} from './errors';
import {
  CANCELAMENTO_CLIENTE_PERMITIDO,
  STATUS_PERMITIDOS_POR_PAPEL,
  podeTransicionar,
} from './statusPedido';

export interface DadosCheckout {
  clienteId: number;
  itens: ItemCarrinho[];
  formaPagamento: FormaPagamento;
  cupomCodigo: string | null;
  enderecoId: number | null;
  /** Endereço em texto, congelado no pedido (RN-10). */
  enderecoSnapshot: string;
}

export interface DadosAvaliacao {
  notaPedido: number;
  notaEntregador: number | null;
  comentario: string | null;
}

/**
 * Regras de negócio do pedido — o serviço mais crítico do sistema.
 *
 * Concentra três responsabilidades que NÃO podem viver nas telas:
 * 1. Criar o pedido com valores recalculados (nunca confiando na UI).
 * 2. Governar a máquina de estados e as permissões por papel.
 * 3. Garantir as regras de avaliação (RN-08).
 */
export class PedidoService {
  constructor(
    private readonly pedidos: IPedidoRepository,
    private readonly enderecos: IEnderecoRepository,
    private readonly cupons: CupomService,
  ) {}

  /**
   * Cria o pedido a partir do carrinho.
   *
   * Ponto central: os valores são RECALCULADOS aqui, a partir dos itens e do
   * cupom revalidado contra o banco. A tela envia o que o usuário viu, mas quem
   * decide quanto ele paga é esta função — se o cupom expirou entre o carrinho e
   * o checkout, a criação falha em vez de conceder um desconto indevido.
   *
   * A atomicidade (pedido + itens + entrega) é responsabilidade do repositório.
   */
  async criar(dados: DadosCheckout): Promise<number> {
    if (dados.itens.length === 0) throw new PedidoVazioError(); // RN-02
    if (!dados.enderecoSnapshot.trim()) throw new EnderecoObrigatorioError();

    const subtotal = CarrinhoService.calcularSubtotal(dados.itens);

    // Revalida o cupom AGORA. Lança se estiver expirado/inativo/abaixo do mínimo.
    const cupom = dados.cupomCodigo
      ? await this.cupons.validar(dados.cupomCodigo, subtotal)
      : null;

    const resumo = CarrinhoService.calcularResumo(dados.itens, cupom);

    const itens: ItemPedidoDTO[] = dados.itens.map((item) => ({
      produtoId: item.produtoId,
      quantidade: item.quantidade,
      precoUnitario: item.precoUnitario,
      observacao: item.observacao,
    }));

    return this.pedidos.criar({
      clienteId: dados.clienteId,
      enderecoId: dados.enderecoId,
      cupomId: cupom?.id ?? null,
      enderecoSnapshot: dados.enderecoSnapshot,
      formaPagamento: dados.formaPagamento,
      subtotal: resumo.subtotal,
      taxaEntrega: resumo.taxaEntrega,
      desconto: resumo.desconto,
      total: resumo.total,
      itens,
    });
  }

  async buscar(id: number): Promise<PedidoDetalhado> {
    const pedido = await this.pedidos.buscarPorId(id);
    if (!pedido) throw new PedidoNaoEncontradoError();

    return pedido;
  }

  async listarDoCliente(clienteId: number): Promise<PedidoListado[]> {
    return this.pedidos.listarPorCliente(clienteId);
  }

  async listarPorStatus(status: StatusPedido[] | null): Promise<PedidoListado[]> {
    return this.pedidos.listarPorStatus(status);
  }

  /**
   * Altera o status — RN-06, RN-07 e RN-09.
   *
   * Único caminho para mudar o status de um pedido em todo o app. Valida, nesta
   * ordem: a transição é possível? o papel pode aplicá-la? este usuário
   * específico pode mexer NESTE pedido?
   *
   * A entrega é movida junto: ao sair para entrega, o entregador é atribuído e
   * o banco carimba a data.
   */
  async alterarStatus(
    pedidoId: number,
    novoStatus: StatusPedido,
    usuario: Usuario,
  ): Promise<void> {
    const pedido = await this.buscar(pedidoId);

    // 1) A transição existe na máquina de estados?
    if (!podeTransicionar(pedido.status, novoStatus)) {
      throw new TransicaoInvalidaError(
        StatusPedidoLabel[pedido.status],
        StatusPedidoLabel[novoStatus],
      );
    }

    // 2) Este PAPEL pode aplicar este status?
    if (!STATUS_PERMITIDOS_POR_PAPEL[usuario.tipo].includes(novoStatus)) {
      throw new SemPermissaoError();
    }

    // 3) Regras específicas de cada papel.
    await this.validarPermissaoNoPedido(pedido, novoStatus, usuario);

    await this.pedidos.atualizarStatus(pedidoId, novoStatus);

    // A entrega acompanha o pedido nos dois status que a envolvem.
    if (novoStatus === StatusPedido.SAIU_PARA_ENTREGA) {
      await this.pedidos.atualizarEntrega(pedidoId, {
        entregadorId: usuario.tipo === TipoUsuario.ENTREGADOR ? usuario.id : undefined,
        status: StatusEntrega.SAIU_PARA_ENTREGA,
      });
    }

    if (novoStatus === StatusPedido.ENTREGUE) {
      await this.pedidos.atualizarEntrega(pedidoId, { status: StatusEntrega.ENTREGUE });
    }
  }

  /** Cancelamento pelo cliente (RN-07: só antes do preparo). */
  async cancelar(pedidoId: number, usuario: Usuario): Promise<void> {
    await this.alterarStatus(pedidoId, StatusPedido.CANCELADO, usuario);
  }

  /**
   * Avalia o pedido — RN-08.
   *
   * Três guardas: o pedido é meu, está ENTREGUE, e ainda não foi avaliado.
   * A terceira também é garantida pelo banco (UNIQUE em `avaliacoes.pedido_id`),
   * mas checar aqui devolve uma mensagem amigável em vez de um erro de SQL.
   */
  async avaliar(pedidoId: number, usuario: Usuario, dados: DadosAvaliacao): Promise<Avaliacao> {
    const pedido = await this.buscar(pedidoId);

    if (pedido.clienteId !== usuario.id) {
      throw new SemPermissaoError('Você só pode avaliar os seus pedidos.');
    }

    if (pedido.status !== StatusPedido.ENTREGUE) throw new PedidoNaoEntregueError();
    if (pedido.avaliacao) throw new PedidoJaAvaliadoError();

    return this.pedidos.criarAvaliacao({
      pedidoId,
      notaPedido: dados.notaPedido,
      // Sem entregador atribuído, não faz sentido guardar nota de entregador.
      notaEntregador: pedido.entregadorNome ? dados.notaEntregador : null,
      comentario: dados.comentario?.trim() || null,
    });
  }

  async buscarEnderecoPrincipal(usuarioId: number) {
    return this.enderecos.buscarPrincipal(usuarioId);
  }

  /** Regras de "quem pode mexer NESTE pedido" (e não apenas "neste status"). */
  private async validarPermissaoNoPedido(
    pedido: PedidoDetalhado,
    novoStatus: StatusPedido,
    usuario: Usuario,
  ): Promise<void> {
    if (usuario.tipo === TipoUsuario.CLIENTE) {
      if (pedido.clienteId !== usuario.id) {
        throw new SemPermissaoError('Este pedido não é seu.');
      }

      if (!CANCELAMENTO_CLIENTE_PERMITIDO.includes(pedido.status)) {
        throw new SemPermissaoError(
          'O pedido já está em preparo. Entre em contato com o restaurante.',
        );
      }
    }

    // RN-09: o entregador só mexe em entregas atribuídas a ele. A exceção é
    // ASSUMIR uma entrega ainda sem dono (entregadorId null) — é assim que ele
    // pega um pedido PRONTO da fila.
    if (usuario.tipo === TipoUsuario.ENTREGADOR) {
      const entrega = await this.pedidos.buscarEntrega(pedido.id);
      const semDono = !entrega?.entregadorId;
      const meu = entrega?.entregadorId === usuario.id;

      const assumindo = novoStatus === StatusPedido.SAIU_PARA_ENTREGA && semDono;

      if (!meu && !assumindo) {
        throw new SemPermissaoError('Esta entrega está atribuída a outro entregador.');
      }
    }
  }
}
