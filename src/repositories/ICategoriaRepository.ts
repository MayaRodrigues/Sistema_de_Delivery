import type { Categoria } from '@/types';

export interface ICategoriaRepository {
  /** Categorias ativas, para os filtros do cardápio. */
  listarAtivas(): Promise<Categoria[]>;
  /** Todas as categorias, incluindo inativas (para o admin). */
  listarTodas(): Promise<Categoria[]>;
  buscarPorId(id: number): Promise<Categoria | null>;
  criar(dados: CriarCategoriaDTO): Promise<number>;
  atualizar(dados: AtualizarCategoriaDTO): Promise<void>;
  deletar(id: number): Promise<void>;
  alternarAtivo(id: number): Promise<void>;
}

export interface CriarCategoriaDTO {
  nome: string;
  icone?: string | null;
  ativo?: boolean;
}

export interface AtualizarCategoriaDTO extends Partial<CriarCategoriaDTO> {
  id: number;
}
