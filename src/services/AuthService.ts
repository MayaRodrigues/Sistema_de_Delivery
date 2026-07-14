import type { IUsuarioRepository } from '@/repositories/IUsuarioRepository';
import { TipoUsuario, type Usuario } from '@/types';
import { gerarHash, gerarSalt, verificarSenha } from '@/utils/crypto';

import {
  CredenciaisInvalidasError,
  EmailJaCadastradoError,
  UsuarioNaoEncontradoError,
} from './errors';

export interface DadosCadastro {
  nome: string;
  email: string;
  telefone: string;
  senha: string;
}

/**
 * Regras de negócio de autenticação.
 *
 * Depende da INTERFACE do repositório, não da implementação SQLite — o que
 * torna esta classe testável sem banco algum. Nenhuma linha de SQL aqui.
 */
export class AuthService {
  constructor(private readonly usuarios: IUsuarioRepository) {}

  /**
   * Autentica o usuário.
   *
   * O hash da senha nunca é revertido: recalculamos o hash da senha digitada
   * usando o salt armazenado e comparamos os dois hashes.
   */
  async login(email: string, senha: string): Promise<Usuario> {
    const usuario = await this.usuarios.buscarPorEmailComCredenciais(email);
    if (!usuario) throw new CredenciaisInvalidasError();

    const senhaCorreta = await verificarSenha(senha, usuario.senhaSalt, usuario.senhaHash);
    if (!senhaCorreta) throw new CredenciaisInvalidasError();

    // Remove as credenciais antes de devolver: hash e salt não saem daqui.
    const { senhaHash: _hash, senhaSalt: _salt, ...usuarioSeguro } = usuario;
    return usuarioSeguro;
  }

  /**
   * Cadastra um novo usuário.
   *
   * Regra: o autocadastro SEMPRE cria um `cliente`. Contas de cozinha,
   * entregador e admin são criadas pelo seed ou pelo administrador — se o tipo
   * viesse do formulário, qualquer pessoa poderia se cadastrar como admin.
   */
  async cadastrar(dados: DadosCadastro): Promise<Usuario> {
    const email = dados.email.trim().toLowerCase();

    if (await this.usuarios.existeEmail(email)) {
      throw new EmailJaCadastradoError();
    }

    const salt = gerarSalt();
    const senhaHash = await gerarHash(dados.senha, salt);

    return this.usuarios.criar({
      nome: dados.nome.trim(),
      email,
      telefone: dados.telefone.trim() || null,
      senhaHash,
      senhaSalt: salt,
      tipo: TipoUsuario.CLIENTE,
    });
  }

  /**
   * Recuperação de senha SIMULADA (conforme o escopo da disciplina).
   *
   * Em produção isto seria um fluxo de duas etapas: o servidor envia um token
   * de uso único por e-mail e só então aceita a nova senha. Sem backend, o app
   * redefine a senha diretamente após confirmar que o e-mail existe.
   * Um novo salt é gerado — a senha antiga se torna irrecuperável.
   */
  async redefinirSenha(email: string, novaSenha: string): Promise<void> {
    const usuario = await this.usuarios.buscarPorEmailComCredenciais(email);
    if (!usuario) throw new UsuarioNaoEncontradoError();

    const salt = gerarSalt();
    const senhaHash = await gerarHash(novaSenha, salt);

    await this.usuarios.atualizarSenha(usuario.id, senhaHash, salt);
  }

  /** Usado na restauração da sessão: valida se o usuário salvo ainda existe. */
  async buscarPorId(id: number): Promise<Usuario | null> {
    return this.usuarios.buscarPorId(id);
  }
}
