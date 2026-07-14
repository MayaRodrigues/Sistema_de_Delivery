import type { SQLiteDatabase } from 'expo-sqlite';

import type { Cupom, TipoDesconto } from '@/types';

import type {
  AtualizarCupomDTO,
  CriarCupomDTO,
  ICupomRepository,
} from './ICupomRepository';

interface CupomRow {
  id: number;
  codigo: string;
  tipoDesconto: TipoDesconto;
  desconto: number;
  valorMinimo: number;
  validade: string | null;
  ativo: number;
}

function mapear(row: CupomRow): Cupom {
  return { ...row, ativo: row.ativo === 1 };
}

export class CupomRepository implements ICupomRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async buscarPorCodigo(codigo: string): Promise<Cupom | null> {
    // Retorna o cupom mesmo se inativo/expirado: quem decide se ele VALE é o
    // CupomService — o repositório apenas informa o que existe no banco.
    const row = await this.db.getFirstAsync<CupomRow>(
      `SELECT id, codigo, tipo_desconto AS tipoDesconto, desconto,
              valor_minimo AS valorMinimo, validade, ativo
         FROM cupons
        WHERE codigo = ?`,
      [codigo.trim()],
    );

    return row ? mapear(row) : null;
  }

  async listar(): Promise<Cupom[]> {
    const rows = await this.db.getAllAsync<CupomRow>(
      `SELECT id, codigo, tipo_desconto AS tipoDesconto, desconto,
              valor_minimo AS valorMinimo, validade, ativo
         FROM cupons
        ORDER BY codigo`,
    );

    return rows.map(mapear);
  }

  async buscarPorId(id: number): Promise<Cupom | null> {
    const row = await this.db.getFirstAsync<CupomRow>(
      `SELECT id, codigo, tipo_desconto AS tipoDesconto, desconto,
              valor_minimo AS valorMinimo, validade, ativo
         FROM cupons
        WHERE id = ?`,
      [id],
    );

    return row ? mapear(row) : null;
  }

  async criar(dados: CriarCupomDTO): Promise<number> {
    const { lastInsertRowId } = await this.db.runAsync(
      `INSERT INTO cupons (codigo, tipo_desconto, desconto, valor_minimo, validade, ativo)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        dados.codigo.toUpperCase(),
        dados.tipoDesconto,
        dados.desconto,
        dados.valorMinimo,
        dados.validade ?? null,
        dados.ativo !== undefined ? (dados.ativo ? 1 : 0) : 1,
      ],
    );

    return lastInsertRowId;
  }

  async atualizar(dados: AtualizarCupomDTO): Promise<void> {
    const { id, ...campos } = dados;

    const updates: string[] = [];
    const valores: (string | number | null)[] = [];

    if (campos.codigo !== undefined) {
      updates.push('codigo = ?');
      valores.push(campos.codigo.toUpperCase());
    }
    if (campos.tipoDesconto !== undefined) {
      updates.push('tipo_desconto = ?');
      valores.push(campos.tipoDesconto);
    }
    if (campos.desconto !== undefined) {
      updates.push('desconto = ?');
      valores.push(campos.desconto);
    }
    if (campos.valorMinimo !== undefined) {
      updates.push('valor_minimo = ?');
      valores.push(campos.valorMinimo);
    }
    if (campos.validade !== undefined) {
      updates.push('validade = ?');
      valores.push(campos.validade);
    }
    if (campos.ativo !== undefined) {
      updates.push('ativo = ?');
      valores.push(campos.ativo ? 1 : 0);
    }

    if (updates.length === 0) return;

    valores.push(id);

    await this.db.runAsync(
      `UPDATE cupons SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      valores,
    );
  }

  async deletar(id: number): Promise<void> {
    await this.db.runAsync(`DELETE FROM cupons WHERE id = ?`, [id]);
  }

  async alternarAtivo(id: number): Promise<void> {
    await this.db.runAsync(
      `UPDATE cupons SET ativo = CASE WHEN ativo = 1 THEN 0 ELSE 1 END, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [id],
    );
  }
}
