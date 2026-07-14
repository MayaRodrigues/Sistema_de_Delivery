import type { SQLiteDatabase } from 'expo-sqlite';

import { runMigrations } from './migrations';
import { runSeed } from './seed';

/**
 * Inicialização do banco. É o `onInit` do `SQLiteProvider`, executado uma vez
 * por abertura do app, ANTES de qualquer tela renderizar.
 *
 * Ordem: PRAGMAs → migrations → seed. Nenhuma das etapas duplica trabalho em
 * execuções seguintes (as migrations checam `user_version`; o seed checa se já
 * existem usuários).
 */
export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  // WAL (Write-Ahead Logging): leituras não bloqueiam escritas. Importante aqui
  // porque a tela lê o cardápio enquanto o pedido está sendo gravado.
  //
  // foreign_keys = ON: o SQLite desliga as FKs por padrão, e o PRAGMA vale por
  // CONEXÃO, não por banco. Sem esta linha, todas as FOREIGN KEY do schema
  // seriam apenas documentação e o banco aceitaria pedidos órfãos.
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
  `);

  await runMigrations(db);
  await runSeed(db);
}
