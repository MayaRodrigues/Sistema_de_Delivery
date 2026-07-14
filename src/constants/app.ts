/** Configurações globais da aplicação (valores de negócio ficam centralizados aqui). */
export const APP_CONFIG = {
  nome: 'Sabor Express',
  slogan: 'O sabor da região, na sua porta',
  /** Nome do arquivo SQLite local (criado na Fase 3). */
  databaseName: 'sabor_express.db',
  /** Chave da sessão persistida no Expo Secure Store. */
  sessionKey: 'sabor_express_session',
} as const;
