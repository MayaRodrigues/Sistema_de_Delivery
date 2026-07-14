import type {
  FormaPagamento,
  StatusEntrega,
  StatusPedido,
  TipoDesconto,
  TipoUsuario,
} from './enums';

/**
 * Entidades do domínio.
 *
 * Convenção: as colunas do banco são `snake_case` (padrão SQL) e as entidades
 * são `camelCase` (padrão TS). Os repositórios fazem a ponte com alias no
 * próprio SELECT (`SELECT categoria_id AS categoriaId`), evitando uma camada
 * de mappers manuais que teria de ser mantida à mão a cada coluna nova.
 *
 * Datas trafegam como string ISO 8601 (formato nativo do SQLite).
 */

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  telefone: string | null;
  tipo: TipoUsuario;
  createdAt: string;
}

/** Usuário + credenciais. Só circula dentro do AuthService — nunca chega à UI. */
export interface UsuarioComCredenciais extends Usuario {
  senhaHash: string;
  senhaSalt: string;
}

export interface Endereco {
  id: number;
  usuarioId: number;
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
  principal: boolean;
}

export interface Categoria {
  id: number;
  nome: string;
  /** Nome do ícone do MaterialCommunityIcons (ex.: 'pizza'). */
  icone: string | null;
  ativo: boolean;
}

export interface Produto {
  id: number;
  categoriaId: number;
  nome: string;
  descricao: string | null;
  preco: number;
  imagem: string | null;
  ativo: boolean;
}

/**
 * Produto enriquecido para a listagem do cardápio.
 *
 * Traz a categoria e a melhor promoção ativa já resolvidas pelo SQL, evitando o
 * problema N+1 (uma consulta extra por produto da lista).
 */
export interface ProdutoListado extends Produto {
  categoriaNome: string;
  categoriaIcone: string | null;
  /** Maior desconto percentual ativo para este produto, ou `null`. */
  descontoPromocional: number | null;
}

export interface Promocao {
  id: number;
  titulo: string;
  descricao: string | null;
  /** Percentual de desconto (0–100). */
  desconto: number;
  /** `null` = promoção institucional (banner); preenchido = promoção de um produto. */
  produtoId: number | null;
  ativo: boolean;
  validade: string | null;
}

export interface Cupom {
  id: number;
  codigo: string;
  tipoDesconto: TipoDesconto;
  /** Percentual (0–100) ou valor fixo em reais, conforme `tipoDesconto`. */
  desconto: number;
  /** Subtotal mínimo do pedido para o cupom valer. */
  valorMinimo: number;
  validade: string | null;
  ativo: boolean;
}

export interface Pedido {
  id: number;
  clienteId: number;
  enderecoId: number | null;
  cupomId: number | null;
  status: StatusPedido;
  subtotal: number;
  taxaEntrega: number;
  desconto: number;
  total: number;
  formaPagamento: FormaPagamento;
  /** Cópia do endereço no momento da compra (RN-10: histórico é imutável). */
  enderecoSnapshot: string;
  data: string;
}

export interface PedidoItem {
  id: number;
  pedidoId: number;
  produtoId: number;
  quantidade: number;
  /** Preço congelado no momento do pedido (RN-10). */
  precoUnitario: number;
  observacao: string | null;
}

/** Item já com os dados do produto — usado na tela de detalhes do pedido. */
export interface PedidoItemDetalhado extends PedidoItem {
  produtoNome: string;
  produtoImagem: string | null;
  categoriaIcone: string | null;
}

/** Pedido resumido para o histórico (evita carregar os itens de todos). */
export interface PedidoListado extends Pedido {
  totalItens: number;
  avaliado: boolean;
}

/** Pedido completo — tela de detalhes/acompanhamento. */
export interface PedidoDetalhado extends Pedido {
  itens: PedidoItemDetalhado[];
  avaliacao: Avaliacao | null;
  entregadorNome: string | null;
  clienteNome: string;
}

export interface Avaliacao {
  id: number;
  pedidoId: number;
  notaPedido: number;
  notaEntregador: number | null;
  comentario: string | null;
  createdAt: string;
}

export interface Entrega {
  id: number;
  pedidoId: number;
  entregadorId: number | null;
  status: StatusEntrega;
  dataSaida: string | null;
  dataEntrega: string | null;
}
