import type { Promocao } from '@/types';

export interface IPromocaoRepository {
  listarTodas(): Promise<Promocao[]>;
  listarAtivas(): Promise<Promocao[]>;
  buscarPorId(id: number): Promise<Promocao | null>;
  criar(dados: CriarPromocaoDTO): Promise<number>;
  atualizar(dados: AtualizarPromocaoDTO): Promise<void>;
  deletar(id: number): Promise<void>;
  alternarAtivo(id: number): Promise<void>;
}

export interface CriarPromocaoDTO {
  titulo: string;
  descricao: string | null;
  desconto: number;
  produtoId: number | null;
  ativo?: boolean;
  validade: string | null;
}

export interface AtualizarPromocaoDTO extends Partial<CriarPromocaoDTO> {
  id: number;
}
