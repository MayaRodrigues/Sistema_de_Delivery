import type { SQLiteDatabase } from 'expo-sqlite';

import type { ProdutoListado } from '@/types';

import type {
  AtualizarProdutoDTO,
  CriarProdutoDTO,
  FiltroProdutos,
  IProdutoRepository,
} from './IProdutoRepository';

/**
 * Linha crua vinda do SQLite.
 *
 * O SQLite não tem tipo booleano — `ativo` chega como 0 ou 1. Tipar a linha
 * separadamente da entidade e converter no mapper evita a mentira de declarar
 * `ativo: boolean` e receber o número 1 (que passaria no `if`, mas quebraria em
 * `ativo === true`).
 */
interface ProdutoRow {
  id: number;
  categoriaId: number;
  nome: string;
  descricao: string | null;
  preco: number;
  imagem: string | null;
  ativo: number;
  categoriaNome: string;
  categoriaIcone: string | null;
  descontoPromocional: number | null;
}

function mapear(row: ProdutoRow): ProdutoListado {
  return { ...row, ativo: row.ativo === 1 };
}

/**
 * Colunas comuns às consultas de produto.
 *
 * A subconsulta de promoção resolve o desconto no próprio SQL: sem ela, a tela
 * precisaria de uma consulta extra POR PRODUTO para descobrir se ele está em
 * promoção (o clássico problema N+1 — 15 produtos = 16 consultas).
 */
const SELECT_PRODUTO = `
  SELECT
    p.id,
    p.categoria_id AS categoriaId,
    p.nome,
    p.descricao,
    p.preco,
    p.imagem,
    p.ativo,
    c.nome  AS categoriaNome,
    c.icone AS categoriaIcone,
    (
      SELECT MAX(pr.desconto)
        FROM promocoes pr
       WHERE pr.produto_id = p.id
         AND pr.ativo = 1
         AND (pr.validade IS NULL OR date(pr.validade) >= date('now'))
    ) AS descontoPromocional
  FROM produtos p
  INNER JOIN categorias c ON c.id = p.categoria_id
`;

export class ProdutoRepository implements IProdutoRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async listar(filtro: FiltroProdutos): Promise<ProdutoListado[]> {
    const termo = filtro.busca?.trim() ?? '';
    const categoriaId = filtro.categoriaId ?? null;
    const incluirInativos = filtro.incluirInativos ?? false;

    // Filtros opcionais resolvidos no SQL com o padrão `? IS NULL OR coluna = ?`.
    // Isso mantém UMA consulta preparada em vez de montar strings condicionalmente
    // — mais legível e sem risco de concatenação.
    const rows = await this.db.getAllAsync<ProdutoRow>(
      `${SELECT_PRODUTO}
        WHERE (? = 0 OR p.ativo = 1)
          AND (? IS NULL OR p.categoria_id = ?)
          AND (? = '' OR p.nome LIKE '%' || ? || '%' OR p.descricao LIKE '%' || ? || '%')
        ORDER BY c.nome, p.nome`,
      [incluirInativos ? 1 : 0, categoriaId, categoriaId, termo, termo, termo],
    );

    return rows.map(mapear);
  }

  async buscarPorId(id: number): Promise<ProdutoListado | null> {
    const row = await this.db.getFirstAsync<ProdutoRow>(`${SELECT_PRODUTO} WHERE p.id = ?`, [id]);

    return row ? mapear(row) : null;
  }

  async criar(dados: CriarProdutoDTO): Promise<number> {
    const { lastInsertRowId } = await this.db.runAsync(
      `INSERT INTO produtos (nome, descricao, preco, categoria_id, imagem, ativo)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        dados.nome,
        dados.descricao,
        dados.preco,
        dados.categoriaId,
        dados.imagem ?? null,
        dados.ativo !== undefined ? (dados.ativo ? 1 : 0) : 1,
      ],
    );

    return lastInsertRowId;
  }

  async atualizar(dados: AtualizarProdutoDTO): Promise<void> {
    const { id, ...campos } = dados;

    const updates: string[] = [];
    const valores: (string | number | null)[] = [];

    if (campos.nome !== undefined) {
      updates.push('nome = ?');
      valores.push(campos.nome);
    }
    if (campos.descricao !== undefined) {
      updates.push('descricao = ?');
      valores.push(campos.descricao);
    }
    if (campos.preco !== undefined) {
      updates.push('preco = ?');
      valores.push(campos.preco);
    }
    if (campos.categoriaId !== undefined) {
      updates.push('categoria_id = ?');
      valores.push(campos.categoriaId);
    }
    if (campos.imagem !== undefined) {
      updates.push('imagem = ?');
      valores.push(campos.imagem);
    }
    if (campos.ativo !== undefined) {
      updates.push('ativo = ?');
      valores.push(campos.ativo ? 1 : 0);
    }

    if (updates.length === 0) return;

    valores.push(id);

    await this.db.runAsync(
      `UPDATE produtos SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      valores,
    );
  }

  async deletar(id: number): Promise<void> {
    await this.db.runAsync(`DELETE FROM produtos WHERE id = ?`, [id]);
  }

  async alternarAtivo(id: number): Promise<void> {
    await this.db.runAsync(
      `UPDATE produtos SET ativo = CASE WHEN ativo = 1 THEN 0 ELSE 1 END, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [id],
    );
  }
}
