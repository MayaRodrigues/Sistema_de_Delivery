import type { SQLiteDatabase } from 'expo-sqlite';

import type { Promocao } from '@/types';

import type {
  AtualizarPromocaoDTO,
  CriarPromocaoDTO,
  IPromocaoRepository,
} from './IPromocaoRepository';

interface PromocaoRow {
  id: number;
  titulo: string;
  descricao: string | null;
  desconto: number;
  produto_id: number | null;
  ativo: number;
  validade: string | null;
}

function mapear(row: PromocaoRow): Promocao {
  return {
    ...row,
    produtoId: row.produto_id,
    ativo: row.ativo === 1,
  };
}

export class PromocaoRepository implements IPromocaoRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async listarTodas(): Promise<Promocao[]> {
    const rows = await this.db.getAllAsync<PromocaoRow>(
      `SELECT id, titulo, descricao, desconto, produto_id, ativo, validade
         FROM promocoes
        ORDER BY titulo`,
    );

    return rows.map(mapear);
  }

  async listarAtivas(): Promise<Promocao[]> {
    const rows = await this.db.getAllAsync<PromocaoRow>(
      `SELECT id, titulo, descricao, desconto, produto_id, ativo, validade
         FROM promocoes
        WHERE ativo = 1
          AND (validade IS NULL OR date(validade) >= date('now'))
        ORDER BY titulo`,
    );

    return rows.map(mapear);
  }

  async buscarPorId(id: number): Promise<Promocao | null> {
    const row = await this.db.getFirstAsync<PromocaoRow>(
      `SELECT id, titulo, descricao, desconto, produto_id, ativo, validade
         FROM promocoes
        WHERE id = ?`,
      [id],
    );

    return row ? mapear(row) : null;
  }

  async criar(dados: CriarPromocaoDTO): Promise<number> {
    const { lastInsertRowId } = await this.db.runAsync(
      `INSERT INTO promocoes (titulo, descricao, desconto, produto_id, ativo, validade)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        dados.titulo,
        dados.descricao ?? null,
        dados.desconto,
        dados.produtoId ?? null,
        dados.ativo !== undefined ? (dados.ativo ? 1 : 0) : 1,
        dados.validade ?? null,
      ],
    );

    return lastInsertRowId;
  }

  async atualizar(dados: AtualizarPromocaoDTO): Promise<void> {
    const { id, ...campos } = dados;

    const updates: string[] = [];
    const valores: (string | number | null)[] = [];

    if (campos.titulo !== undefined) {
      updates.push('titulo = ?');
      valores.push(campos.titulo);
    }
    if (campos.descricao !== undefined) {
      updates.push('descricao = ?');
      valores.push(campos.descricao);
    }
    if (campos.desconto !== undefined) {
      updates.push('desconto = ?');
      valores.push(campos.desconto);
    }
    if (campos.produtoId !== undefined) {
      updates.push('produto_id = ?');
      valores.push(campos.produtoId);
    }
    if (campos.ativo !== undefined) {
      updates.push('ativo = ?');
      valores.push(campos.ativo ? 1 : 0);
    }
    if (campos.validade !== undefined) {
      updates.push('validade = ?');
      valores.push(campos.validade);
    }

    if (updates.length === 0) return;

    valores.push(id);

    await this.db.runAsync(
      `UPDATE promocoes SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      valores,
    );
  }

  async deletar(id: number): Promise<void> {
    await this.db.runAsync(`DELETE FROM promocoes WHERE id = ?`, [id]);
  }

  async alternarAtivo(id: number): Promise<void> {
    await this.db.runAsync(
      `UPDATE promocoes SET ativo = CASE WHEN ativo = 1 THEN 0 ELSE 1 END, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [id],
    );
  }
}
