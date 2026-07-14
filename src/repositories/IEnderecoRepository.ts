import type { Endereco } from '@/types';

export interface EnderecoDTO {
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

export interface IEnderecoRepository {
  buscarPrincipal(usuarioId: number): Promise<Endereco | null>;
  /** Cria ou atualiza o endereço principal do usuário. */
  salvarPrincipal(usuarioId: number, dados: EnderecoDTO): Promise<Endereco>;
}
