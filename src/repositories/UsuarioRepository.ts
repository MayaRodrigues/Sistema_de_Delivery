import type { SQLiteDatabase } from 'expo-sqlite';

import type { Usuario, UsuarioComCredenciais } from '@/types';

import type { CriarUsuarioDTO, IUsuarioRepository } from './IUsuarioRepository';

/**
 * Implementação SQLite do repositório de usuários.
 *
 * Responsabilidade única: traduzir entre linhas do banco e entidades do
 * domínio. Nenhuma regra de negócio mora aqui — este repositório aceitaria com
 * prazer um e-mail duplicado; quem barra isso é o AuthService (e, em última
 * instância, a constraint UNIQUE do banco).
 *
 * Toda consulta usa parâmetros vinculados (`?`) — nunca interpolação de string.
 * É o que fecha a porta para SQL injection.
 *
 * O `AS` nos SELECTs converte `snake_case` (banco) em `camelCase` (TypeScript).
 */
export class UsuarioRepository implements IUsuarioRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async buscarPorId(id: number): Promise<Usuario | null> {
    return this.db.getFirstAsync<Usuario>(
      `SELECT id, nome, email, telefone, tipo, created_at AS createdAt
         FROM usuarios
        WHERE id = ?`,
      [id],
    );
  }

  async buscarPorEmailComCredenciais(email: string): Promise<UsuarioComCredenciais | null> {
    return this.db.getFirstAsync<UsuarioComCredenciais>(
      `SELECT id, nome, email, telefone, tipo, created_at AS createdAt,
              senha_hash AS senhaHash, senha_salt AS senhaSalt
         FROM usuarios
        WHERE email = ?`,
      [email.trim()],
    );
  }

  async existeEmail(email: string): Promise<boolean> {
    // A coluna é COLLATE NOCASE, então a comparação já é case-insensitive.
    const resultado = await this.db.getFirstAsync<{ total: number }>(
      'SELECT COUNT(*) AS total FROM usuarios WHERE email = ?',
      [email.trim()],
    );
    return (resultado?.total ?? 0) > 0;
  }

  async criar(dados: CriarUsuarioDTO): Promise<Usuario> {
    const { lastInsertRowId } = await this.db.runAsync(
      `INSERT INTO usuarios (nome, email, senha_hash, senha_salt, telefone, tipo)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [dados.nome, dados.email, dados.senhaHash, dados.senhaSalt, dados.telefone, dados.tipo],
    );

    const criado = await this.buscarPorId(lastInsertRowId);
    if (!criado) throw new Error('Falha ao recuperar o usuário recém-criado.');
    return criado;
  }

  async atualizarPerfil(
    id: number,
    dados: { nome: string; telefone: string | null },
  ): Promise<void> {
    await this.db.runAsync(
      `UPDATE usuarios
          SET nome = ?, telefone = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?`,
      [dados.nome, dados.telefone, id],
    );
  }

  async atualizarSenha(id: number, senhaHash: string, senhaSalt: string): Promise<void> {
    await this.db.runAsync(
      `UPDATE usuarios
          SET senha_hash = ?, senha_salt = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?`,
      [senhaHash, senhaSalt, id],
    );
  }
}
