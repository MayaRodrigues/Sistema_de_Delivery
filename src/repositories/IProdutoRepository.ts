import type { ProdutoListado } from '@/types';

export interface FiltroProdutos {
  /** Texto buscado no nome e na descrição (case-insensitive). */
  busca?: string;
  /** `null`/ausente = todas as categorias. */
  categoriaId?: number | null;
  incluirInativos?: boolean;
}

export interface CriarProdutoDTO {
  nome: string;
  descricao: string;
  preco: number;
  categoriaId: number;
  imagem?: string | null;
  ativo?: boolean;
}

export interface AtualizarProdutoDTO extends Partial<CriarProdutoDTO> {
  id: number;
}

export interface IProdutoRepository {
  listar(filtro: FiltroProdutos): Promise<ProdutoListado[]>;
  buscarPorId(id: number): Promise<ProdutoListado | null>;
  criar(dados: CriarProdutoDTO): Promise<number>;
  atualizar(dados: AtualizarProdutoDTO): Promise<void>;
  deletar(id: number): Promise<void>;
  alternarAtivo(id: number): Promise<void>;
}
