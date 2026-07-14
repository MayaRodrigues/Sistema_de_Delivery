import type { Migration } from './types';

/**
 * Migration 001 — schema inicial.
 *
 * Convenções adotadas em todas as tabelas:
 * - `id INTEGER PRIMARY KEY AUTOINCREMENT` (alias do rowid, índice implícito).
 * - Datas em TEXT ISO 8601 UTC via `CURRENT_TIMESTAMP` (formato ordenável).
 * - Booleanos em INTEGER 0/1 (o SQLite não tem tipo booleano).
 * - Enums protegidos por `CHECK`, espelhando `src/types/enums.ts`.
 * - Dinheiro em REAL. Em produção financeira o correto seria INTEGER em
 *   centavos (REAL sofre com arredondamento binário); aqui o REAL mantém o
 *   código legível e a precisão é suficiente para o escopo do projeto.
 */
export const migration001: Migration = {
  version: 1,
  name: 'schema_inicial',
  sql: `
    -- ========================= USUÁRIOS =========================
    CREATE TABLE usuarios (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      nome        TEXT NOT NULL,
      email       TEXT NOT NULL UNIQUE COLLATE NOCASE,
      senha_hash  TEXT NOT NULL,
      senha_salt  TEXT NOT NULL,
      telefone    TEXT,
      tipo        TEXT NOT NULL DEFAULT 'cliente'
                  CHECK (tipo IN ('cliente', 'cozinha', 'entregador', 'admin')),
      created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- COLLATE NOCASE no email: "Joao@X.com" e "joao@x.com" são o mesmo login.

    -- ========================= ENDEREÇOS ========================
    CREATE TABLE enderecos (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id  INTEGER NOT NULL,
      rua         TEXT NOT NULL,
      numero      TEXT NOT NULL,
      bairro      TEXT NOT NULL,
      cidade      TEXT NOT NULL,
      estado      TEXT NOT NULL CHECK (length(estado) = 2),
      cep         TEXT NOT NULL,
      principal   INTEGER NOT NULL DEFAULT 0 CHECK (principal IN (0, 1)),
      created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
    );
    CREATE INDEX idx_enderecos_usuario ON enderecos (usuario_id);

    -- ========================= CATEGORIAS =======================
    CREATE TABLE categorias (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      nome        TEXT NOT NULL UNIQUE,
      icone       TEXT,
      ativo       INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
      created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- ========================= PRODUTOS =========================
    CREATE TABLE produtos (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      categoria_id  INTEGER NOT NULL,
      nome          TEXT NOT NULL,
      descricao     TEXT,
      preco         REAL NOT NULL CHECK (preco > 0),
      imagem        TEXT,
      ativo         INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
      created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      -- RESTRICT: não se apaga uma categoria que ainda tem produtos.
      FOREIGN KEY (categoria_id) REFERENCES categorias (id) ON DELETE RESTRICT
    );
    CREATE INDEX idx_produtos_categoria ON produtos (categoria_id);
    CREATE INDEX idx_produtos_ativo ON produtos (ativo);

    -- ========================= PROMOÇÕES ========================
    CREATE TABLE promocoes (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo      TEXT NOT NULL,
      descricao   TEXT,
      desconto    REAL NOT NULL CHECK (desconto > 0 AND desconto <= 100),
      -- NULL = promoção institucional (banner da home).
      produto_id  INTEGER,
      validade    TEXT,
      ativo       INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
      created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (produto_id) REFERENCES produtos (id) ON DELETE CASCADE
    );

    -- ========================== CUPONS ==========================
    CREATE TABLE cupons (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo        TEXT NOT NULL UNIQUE COLLATE NOCASE,
      tipo_desconto TEXT NOT NULL DEFAULT 'percentual'
                    CHECK (tipo_desconto IN ('percentual', 'fixo')),
      desconto      REAL NOT NULL CHECK (desconto > 0),
      valor_minimo  REAL NOT NULL DEFAULT 0 CHECK (valor_minimo >= 0),
      validade      TEXT,
      ativo         INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
      created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- ========================== PEDIDOS =========================
    CREATE TABLE pedidos (
      id                 INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id         INTEGER NOT NULL,
      endereco_id        INTEGER,
      cupom_id           INTEGER,
      status             TEXT NOT NULL DEFAULT 'PENDENTE'
                         CHECK (status IN ('PENDENTE', 'CONFIRMADO', 'EM_PREPARO', 'PRONTO',
                                           'SAIU_PARA_ENTREGA', 'ENTREGUE', 'CANCELADO')),
      subtotal           REAL NOT NULL CHECK (subtotal >= 0),
      taxa_entrega       REAL NOT NULL DEFAULT 0 CHECK (taxa_entrega >= 0),
      desconto           REAL NOT NULL DEFAULT 0 CHECK (desconto >= 0),
      total              REAL NOT NULL CHECK (total >= 0),
      forma_pagamento    TEXT NOT NULL
                         CHECK (forma_pagamento IN ('dinheiro', 'pix',
                                                    'cartao_credito', 'cartao_debito')),
      -- Cópia textual do endereço no momento da compra (RN-10): se o cliente
      -- editar o endereço depois, o histórico do pedido não muda.
      endereco_snapshot  TEXT NOT NULL,
      data               TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at         TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      -- RESTRICT: um cliente com pedidos não é removido (integridade do histórico).
      FOREIGN KEY (cliente_id) REFERENCES usuarios (id) ON DELETE RESTRICT,
      FOREIGN KEY (endereco_id) REFERENCES enderecos (id) ON DELETE SET NULL,
      FOREIGN KEY (cupom_id) REFERENCES cupons (id) ON DELETE SET NULL
    );
    CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id);
    CREATE INDEX idx_pedidos_status ON pedidos (status);
    CREATE INDEX idx_pedidos_data ON pedidos (data);

    -- ======================= ITENS DO PEDIDO ====================
    CREATE TABLE pedido_itens (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id       INTEGER NOT NULL,
      produto_id      INTEGER NOT NULL,
      quantidade      INTEGER NOT NULL CHECK (quantidade > 0),
      -- Preço congelado na compra (RN-10): alterar o catálogo não altera o passado.
      preco_unitario  REAL NOT NULL CHECK (preco_unitario >= 0),
      observacao      TEXT,
      created_at      TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pedido_id) REFERENCES pedidos (id) ON DELETE CASCADE,
      FOREIGN KEY (produto_id) REFERENCES produtos (id) ON DELETE RESTRICT
    );
    CREATE INDEX idx_pedido_itens_pedido ON pedido_itens (pedido_id);

    -- ========================= AVALIAÇÕES =======================
    CREATE TABLE avaliacoes (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      -- UNIQUE garante a RN-08 no próprio banco: uma avaliação por pedido.
      pedido_id        INTEGER NOT NULL UNIQUE,
      nota_pedido      INTEGER NOT NULL CHECK (nota_pedido BETWEEN 1 AND 5),
      nota_entregador  INTEGER CHECK (nota_entregador BETWEEN 1 AND 5),
      comentario       TEXT,
      created_at       TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pedido_id) REFERENCES pedidos (id) ON DELETE CASCADE
    );

    -- ========================== ENTREGAS ========================
    CREATE TABLE entregas (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id      INTEGER NOT NULL UNIQUE,
      -- NULL enquanto nenhum entregador assumiu a entrega.
      entregador_id  INTEGER,
      status         TEXT NOT NULL DEFAULT 'AGUARDANDO'
                     CHECK (status IN ('AGUARDANDO', 'SAIU_PARA_ENTREGA', 'ENTREGUE')),
      data_saida     TEXT,
      data_entrega   TEXT,
      created_at     TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at     TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pedido_id) REFERENCES pedidos (id) ON DELETE CASCADE,
      FOREIGN KEY (entregador_id) REFERENCES usuarios (id) ON DELETE SET NULL
    );
    CREATE INDEX idx_entregas_entregador ON entregas (entregador_id);
    CREATE INDEX idx_entregas_status ON entregas (status);
  `,
};
