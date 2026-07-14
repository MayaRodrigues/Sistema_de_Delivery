import type { EnderecoDTO, IEnderecoRepository } from '@/repositories/IEnderecoRepository';
import type { IUsuarioRepository } from '@/repositories/IUsuarioRepository';
import type { Endereco, Usuario } from '@/types';

import { UsuarioNaoEncontradoError } from './errors';

export interface DadosPerfil {
  nome: string;
  email: string;
  telefone: string;
}

/**
 * Perfil do usuário: dados pessoais e endereço principal.
 *
 * O e-mail NÃO é editável: ele é a identidade do login e a chave UNIQUE do
 * banco. Permitir a troca exigiria reverificação — fora do escopo, e pior:
 * daria a falsa impressão de que a mudança é segura.
 */
export class PerfilService {
  constructor(
    private readonly usuarios: IUsuarioRepository,
    private readonly enderecos: IEnderecoRepository,
  ) {}

  async atualizarDados(usuarioId: number, dados: DadosPerfil): Promise<Usuario> {
    const usuario = await this.usuarios.buscarPorId(usuarioId);
    if (!usuario) throw new UsuarioNaoEncontradoError();

    await this.usuarios.atualizarPerfil(usuarioId, {
      nome: dados.nome.trim(),
      telefone: dados.telefone.trim() || null,
    });

    const atualizado = await this.usuarios.buscarPorId(usuarioId);
    if (!atualizado) throw new UsuarioNaoEncontradoError();

    return atualizado;
  }

  async buscarEndereco(usuarioId: number): Promise<Endereco | null> {
    return this.enderecos.buscarPrincipal(usuarioId);
  }

  async salvarEndereco(usuarioId: number, dados: EnderecoDTO): Promise<Endereco> {
    return this.enderecos.salvarPrincipal(usuarioId, {
      ...dados,
      estado: dados.estado.trim().toUpperCase(), // o CHECK do banco exige 2 letras
    });
  }
}

/** Formata o endereço para o snapshot do pedido e para exibição. */
export function formatarEndereco(endereco: EnderecoDTO): string {
  return `${endereco.rua}, ${endereco.numero} - ${endereco.bairro}, ${endereco.cidade}/${endereco.estado.toUpperCase()} - CEP ${endereco.cep}`;
}
