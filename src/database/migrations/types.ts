/**
 * Contrato de uma migration.
 *
 * `version` deve ser sequencial (1, 2, 3...) e nunca reutilizada: é o valor
 * gravado em `PRAGMA user_version` para marcar até onde o banco já evoluiu.
 */
export interface Migration {
  version: number;
  name: string;
  /** DDL/DML da migration. Pode conter vários statements separados por `;`. */
  sql: string;
}
