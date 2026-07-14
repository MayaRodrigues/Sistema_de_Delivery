import type { Cupom, TipoDesconto } from '@/types';

export interface ICupomRepository {
  /** Busca pelo código (case-insensitive — a coluna é COLLATE NOCASE). */
  buscarPorCodigo(codigo: string): Promise<Cupom | null>;
  listar(): Promise<Cupom[]>;
  buscarPorId(id: number): Promise<Cupom | null>;
  criar(dados: CriarCupomDTO): Promise<number>;
  atualizar(dados: AtualizarCupomDTO): Promise<void>;
  deletar(id: number): Promise<void>;
  alternarAtivo(id: number): Promise<void>;
}

export interface CriarCupomDTO {
  codigo: string;
  tipoDesconto: TipoDesconto;
  desconto: number;
  valorMinimo: number;
  validade: string | null;
  ativo?: boolean;
}

export interface AtualizarCupomDTO extends Partial<CriarCupomDTO> {
  id: number;
}
