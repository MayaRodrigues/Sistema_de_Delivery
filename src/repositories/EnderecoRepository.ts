import type { SQLiteDatabase } from 'expo-sqlite';

import type { Endereco } from '@/types';

import type { EnderecoDTO, IEnderecoRepository } from './IEnderecoRepository';

interface EnderecoRow extends Omit<Endereco, 'principal'> {
  principal: number;
}

export class EnderecoRepository implements IEnderecoRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async buscarPrincipal(usuarioId: number): Promise<Endereco | null> {
    const row = await this.db.getFirstAsync<EnderecoRow>(
      `SELECT id, usuario_id AS usuarioId, rua, numero, bairro, cidade, estado, cep, principal
         FROM enderecos
        WHERE usuario_id = ?
        ORDER BY principal DESC, id DESC
        LIMIT 1`,
      [usuarioId],
    );

    return row ? { ...row, principal: row.principal === 1 } : null;
  }

  /**
   * Upsert do endereço principal.
   *
   * Atualiza a linha existente em vez de inserir outra. Importante: pedidos
   * antigos apontam para este `endereco_id`, mas guardam o `endereco_snapshot`
   * em texto (RN-10) — então editar o endereço aqui NÃO reescreve o histórico.
   */
  async salvarPrincipal(usuarioId: number, dados: EnderecoDTO): Promise<Endereco> {
    const existente = await this.buscarPrincipal(usuarioId);

    if (existente) {
      await this.db.runAsync(
        `UPDATE enderecos
            SET rua = ?, numero = ?, bairro = ?, cidade = ?, estado = ?, cep = ?,
                principal = 1, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?`,
        [
          dados.rua,
          dados.numero,
          dados.bairro,
          dados.cidade,
          dados.estado,
          dados.cep,
          existente.id,
        ],
      );

      return { ...existente, ...dados, principal: true };
    }

    const { lastInsertRowId } = await this.db.runAsync(
      `INSERT INTO enderecos (usuario_id, rua, numero, bairro, cidade, estado, cep, principal)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [usuarioId, dados.rua, dados.numero, dados.bairro, dados.cidade, dados.estado, dados.cep],
    );

    return { id: lastInsertRowId, usuarioId, ...dados, principal: true };
  }
}
