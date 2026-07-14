import type { SQLiteDatabase } from 'expo-sqlite';

import type { Categoria } from '@/types';

import type {
  AtualizarCategoriaDTO,
  CriarCategoriaDTO,
  ICategoriaRepository,
} from './ICategoriaRepository';

interface CategoriaRow {
  id: number;
  nome: string;
  icone: string | null;
  ativo: number;
}

function mapear(row: CategoriaRow): Categoria {
  return { ...row, ativo: row.ativo === 1 };
}

export class CategoriaRepository implements ICategoriaRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async listarAtivas(): Promise<Categoria[]> {
    const rows = await this.db.getAllAsync<CategoriaRow>(
      `SELECT id, nome, icone, ativo
         FROM categorias
        WHERE ativo = 1
        ORDER BY nome`,
    );

    return rows.map(mapear);
  }

  async listarTodas(): Promise<Categoria[]> {
    const rows = await this.db.getAllAsync<CategoriaRow>(
      `SELECT id, nome, icone, ativo
         FROM categorias
        ORDER BY nome`,
    );

    return rows.map(mapear);
  }

  async buscarPorId(id: number): Promise<Categoria | null> {
    const row = await this.db.getFirstAsync<CategoriaRow>(
      `SELECT id, nome, icone, ativo
         FROM categorias
        WHERE id = ?`,
      [id],
    );

    return row ? mapear(row) : null;
  }

  async criar(dados: CriarCategoriaDTO): Promise<number> {
    const { lastInsertRowId } = await this.db.runAsync(
      `INSERT INTO categorias (nome, icone, ativo)
       VALUES (?, ?, ?)`,
      [dados.nome, dados.icone ?? null, dados.ativo !== undefined ? (dados.ativo ? 1 : 0) : 1],
    );

    return lastInsertRowId;
  }

  async atualizar(dados: AtualizarCategoriaDTO): Promise<void> {
    const { id, ...campos } = dados;

    const updates: string[] = [];
    const valores: (string | number | null)[] = [];

    if (campos.nome !== undefined) {
      updates.push('nome = ?');
      valores.push(campos.nome);
    }
    if (campos.icone !== undefined) {
      updates.push('icone = ?');
      valores.push(campos.icone);
    }
    if (campos.ativo !== undefined) {
      updates.push('ativo = ?');
      valores.push(campos.ativo ? 1 : 0);
    }

    if (updates.length === 0) return;

    valores.push(id);

    await this.db.runAsync(
      `UPDATE categorias SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      valores,
    );
  }

  async deletar(id: number): Promise<void> {
    await this.db.runAsync(`DELETE FROM categorias WHERE id = ?`, [id]);
  }

  async alternarAtivo(id: number): Promise<void> {
    await this.db.runAsync(
      `UPDATE categorias SET ativo = CASE WHEN ativo = 1 THEN 0 ELSE 1 END, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [id],
    );
  }
}
