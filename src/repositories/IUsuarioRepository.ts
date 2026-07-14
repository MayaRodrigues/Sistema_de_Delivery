import type { TipoUsuario, Usuario, UsuarioComCredenciais } from '@/types';

/** Dados necessários para criar um usuário (id e datas são gerados pelo banco). */
export interface CriarUsuarioDTO {
  nome: string;
  email: string;
  telefone: string | null;
  senhaHash: string;
  senhaSalt: string;
  tipo: TipoUsuario;
}

/**
 * Contrato de acesso a dados de usuários.
 *
 * O AuthService depende DESTA interface, não da implementação SQLite (Princípio
 * da Inversão de Dependência). Consequências práticas:
 * - a regra de negócio pode ser testada com um repositório falso, sem banco;
 * - trocar SQLite por uma API REST amanhã não toca uma linha do AuthService.
 */
export interface IUsuarioRepository {
  buscarPorId(id: number): Promise<Usuario | null>;
  /** Retorna o usuário COM as credenciais — uso exclusivo do AuthService. */
  buscarPorEmailComCredenciais(email: string): Promise<UsuarioComCredenciais | null>;
  existeEmail(email: string): Promise<boolean>;
  criar(dados: CriarUsuarioDTO): Promise<Usuario>;
  atualizarSenha(id: number, senhaHash: string, senhaSalt: string): Promise<void>;
  /** O e-mail e o tipo NÃO são editáveis pelo usuário (ver PerfilService). */
  atualizarPerfil(id: number, dados: { nome: string; telefone: string | null }): Promise<void>;
}
