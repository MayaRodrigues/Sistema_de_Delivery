import type { SQLiteDatabase } from 'expo-sqlite';

import { migration001 } from './001_schema_inicial';
import type { Migration } from './types';

export type { Migration } from './types';

/**
 * Registro de migrations. Para evoluir o schema, crie `002_xxx.ts` e adicione
 * aqui — NUNCA edite uma migration já publicada: bancos que já a aplicaram não
 * a executariam de novo, e os schemas divergiriam entre dispositivos.
 */
export const migrations: Migration[] = [migration001].sort((a, b) => a.version - b.version);

/**
 * Aplica as migrations pendentes.
 *
 * O controle de versão usa `PRAGMA user_version`, um inteiro que o SQLite
 * guarda dentro do próprio arquivo do banco. Fluxo: lê a versão atual, executa
 * só as migrations com versão maior e grava a nova versão. Cada migration roda
 * em uma transação — se qualquer statement falhar, ela é revertida inteira e o
 * banco permanece na versão anterior (nunca meio-migrado).
 *
 * @returns a versão do schema após a execução.
 */
export async function runMigrations(db: SQLiteDatabase): Promise<number> {
  const resultado = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const versaoAtual = resultado?.user_version ?? 0;

  const pendentes = migrations.filter((m) => m.version > versaoAtual);
  if (pendentes.length === 0) return versaoAtual;

  for (const migration of pendentes) {
    // `PRAGMA` não aceita parâmetros vinculados (`?`), só interpolação. Como o
    // valor vem de código nosso, validamos que é inteiro antes de concatenar —
    // fecha qualquer possibilidade de injeção.
    if (!Number.isInteger(migration.version)) {
      throw new Error(`Migration com versão inválida: ${migration.name}`);
    }

    await db.withTransactionAsync(async () => {
      await db.execAsync(migration.sql);
      await db.execAsync(`PRAGMA user_version = ${migration.version}`);
    });

    console.warn(`[DB] Migration aplicada: ${migration.version} - ${migration.name}`);
  }

  return pendentes[pendentes.length - 1]!.version;
}
