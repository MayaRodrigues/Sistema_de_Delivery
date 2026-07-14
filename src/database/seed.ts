import type { SQLiteDatabase } from 'expo-sqlite';

import { TipoDesconto, TipoUsuario } from '@/types';
import { gerarHash, gerarSalt } from '@/utils/crypto';

/**
 * Seed do banco — dados iniciais para desenvolvimento e avaliação.
 *
 * É IDEMPOTENTE: só popula se a tabela `usuarios` estiver vazia. Como o
 * `onInit` do SQLiteProvider roda a cada abertura do app, sem essa checagem os
 * dados seriam duplicados a cada reload.
 *
 * Senha de todos os usuários de teste: 123456
 */

const SENHA_PADRAO = '123456';

const USUARIOS = [
  {
    nome: 'Usuário Cliente',
    email: 'cliente@teste.com',
    telefone: '(11) 91111-1111',
    tipo: TipoUsuario.CLIENTE,
  },
  {
    nome: 'Chef Cozinha',
    email: 'cozinha@teste.com',
    telefone: '(11) 92222-2222',
    tipo: TipoUsuario.COZINHA,
  },
  {
    nome: 'Carlos Entregador',
    email: 'entregador@teste.com',
    telefone: '(11) 93333-3333',
    tipo: TipoUsuario.ENTREGADOR,
  },
  {
    nome: 'Ana Administradora',
    email: 'admin@teste.com',
    telefone: '(11) 94444-4444',
    tipo: TipoUsuario.ADMIN,
  },
];

/** `icone` = nome válido do MaterialCommunityIcons (usado nos chips de filtro). */
const CATEGORIAS = [
  { nome: 'Pizzas', icone: 'pizza' },
  { nome: 'Hambúrgueres', icone: 'hamburger' },
  { nome: 'Japonesa', icone: 'rice' },
  { nome: 'Porções', icone: 'french-fries' },
  { nome: 'Bebidas', icone: 'cup' },
  { nome: 'Sobremesas', icone: 'ice-cream' },
];

/** `categoria` referencia CATEGORIAS.nome — resolvido para o id real no insert. */
const PRODUTOS = [
  {
    categoria: 'Pizzas',
    nome: 'Pizza Margherita',
    descricao: 'Molho de tomate italiano, mussarela de búfala e manjericão fresco.',
    preco: 44.9,
  },
  {
    categoria: 'Pizzas',
    nome: 'Pizza Calabresa',
    descricao: 'Calabresa artesanal fatiada, cebola roxa e azeitonas.',
    preco: 42.9,
  },
  {
    categoria: 'Pizzas',
    nome: 'Pizza Quatro Queijos',
    descricao: 'Mussarela, provolone, gorgonzola e parmesão.',
    preco: 49.9,
  },
  {
    categoria: 'Hambúrgueres',
    nome: 'Classic Burger',
    descricao: 'Blend 180g, queijo cheddar, alface, tomate e molho da casa.',
    preco: 28.9,
  },
  {
    categoria: 'Hambúrgueres',
    nome: 'Bacon Supreme',
    descricao: 'Blend 180g, cheddar duplo, bacon crocante e cebola caramelizada.',
    preco: 34.9,
  },
  {
    categoria: 'Hambúrgueres',
    nome: 'Veggie Burger',
    descricao: 'Hambúrguer de grão-de-bico, rúcula e maionese vegana.',
    preco: 30.9,
  },
  {
    categoria: 'Japonesa',
    nome: 'Combinado 20 peças',
    descricao: 'Sashimi, niguiri e uramaki selecionados pelo sushiman.',
    preco: 69.9,
  },
  {
    categoria: 'Japonesa',
    nome: 'Temaki Salmão',
    descricao: 'Cone de alga com arroz, salmão fresco e cream cheese.',
    preco: 32.9,
  },
  {
    categoria: 'Porções',
    nome: 'Batata Frita Rústica',
    descricao: 'Porção 400g com alecrim e maionese da casa.',
    preco: 24.9,
  },
  {
    categoria: 'Porções',
    nome: 'Isca de Frango',
    descricao: 'Porção 500g empanada na farinha panko.',
    preco: 36.9,
  },
  {
    categoria: 'Bebidas',
    nome: 'Refrigerante Lata 350ml',
    descricao: 'Coca-Cola, Guaraná ou Sprite.',
    preco: 6.5,
  },
  {
    categoria: 'Bebidas',
    nome: 'Suco Natural 500ml',
    descricao: 'Laranja, abacaxi com hortelã ou maracujá.',
    preco: 12.9,
  },
  { categoria: 'Bebidas', nome: 'Água Mineral 500ml', descricao: 'Com ou sem gás.', preco: 4.5 },
  {
    categoria: 'Sobremesas',
    nome: 'Petit Gâteau',
    descricao: 'Bolo quente de chocolate com sorvete de creme.',
    preco: 22.9,
  },
  {
    categoria: 'Sobremesas',
    nome: 'Pudim de Leite',
    descricao: 'Receita tradicional da casa, com calda de caramelo.',
    preco: 14.9,
  },
];

const CUPONS = [
  {
    codigo: 'BEMVINDO10',
    tipoDesconto: TipoDesconto.PERCENTUAL,
    desconto: 10,
    valorMinimo: 30,
    validade: '2027-12-31',
  },
  {
    codigo: 'SABOR15',
    tipoDesconto: TipoDesconto.PERCENTUAL,
    desconto: 15,
    valorMinimo: 60,
    validade: '2027-12-31',
  },
  {
    codigo: 'MENOS5',
    tipoDesconto: TipoDesconto.FIXO,
    desconto: 5,
    valorMinimo: 25,
    validade: '2027-12-31',
  },
  // Cupom expirado de propósito: permite testar a validação da RN-04.
  {
    codigo: 'EXPIRADO',
    tipoDesconto: TipoDesconto.PERCENTUAL,
    desconto: 50,
    valorMinimo: 0,
    validade: '2024-01-01',
  },
];

const PROMOCOES = [
  {
    titulo: 'Terça da Pizza',
    descricao: '15% OFF em todas as pizzas às terças-feiras.',
    desconto: 15,
    produto: 'Pizza Margherita',
  },
  {
    titulo: 'Combo Burger',
    descricao: '10% OFF no Bacon Supreme.',
    desconto: 10,
    produto: 'Bacon Supreme',
  },
];

/** Verifica se o banco já foi populado — a checagem que torna o seed idempotente. */
async function jaPopulado(db: SQLiteDatabase): Promise<boolean> {
  const resultado = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM usuarios',
  );
  return (resultado?.total ?? 0) > 0;
}

export async function runSeed(db: SQLiteDatabase): Promise<void> {
  if (await jaPopulado(db)) return;

  // Os hashes são calculados ANTES da transação: `digestStringAsync` é uma
  // chamada assíncrona ao módulo nativo e não deve segurar a transação aberta.
  const usuariosComHash = await Promise.all(
    USUARIOS.map(async (usuario) => {
      const salt = gerarSalt();
      const hash = await gerarHash(SENHA_PADRAO, salt);
      return { ...usuario, salt, hash };
    }),
  );

  await db.withTransactionAsync(async () => {
    // ---------- Usuários ----------
    const idsUsuarios = new Map<string, number>();
    for (const usuario of usuariosComHash) {
      const { lastInsertRowId } = await db.runAsync(
        `INSERT INTO usuarios (nome, email, senha_hash, senha_salt, telefone, tipo)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [usuario.nome, usuario.email, usuario.hash, usuario.salt, usuario.telefone, usuario.tipo],
      );
      idsUsuarios.set(usuario.email, lastInsertRowId);
    }

    // ---------- Endereço do cliente de teste ----------
    const clienteId = idsUsuarios.get('cliente@teste.com')!;
    await db.runAsync(
      `INSERT INTO enderecos (usuario_id, rua, numero, bairro, cidade, estado, cep, principal)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [clienteId, 'Rua das Palmeiras', '250', 'Centro', 'Campinas', 'SP', '13010-000'],
    );

    // ---------- Categorias ----------
    const idsCategorias = new Map<string, number>();
    for (const categoria of CATEGORIAS) {
      const { lastInsertRowId } = await db.runAsync(
        'INSERT INTO categorias (nome, icone) VALUES (?, ?)',
        [categoria.nome, categoria.icone],
      );
      idsCategorias.set(categoria.nome, lastInsertRowId);
    }

    // ---------- Produtos ----------
    const idsProdutos = new Map<string, number>();
    for (const produto of PRODUTOS) {
      const categoriaId = idsCategorias.get(produto.categoria);
      if (!categoriaId) throw new Error(`Seed: categoria inexistente "${produto.categoria}"`);

      const { lastInsertRowId } = await db.runAsync(
        'INSERT INTO produtos (categoria_id, nome, descricao, preco) VALUES (?, ?, ?, ?)',
        [categoriaId, produto.nome, produto.descricao, produto.preco],
      );
      idsProdutos.set(produto.nome, lastInsertRowId);
    }

    // ---------- Cupons ----------
    for (const cupom of CUPONS) {
      await db.runAsync(
        `INSERT INTO cupons (codigo, tipo_desconto, desconto, valor_minimo, validade)
         VALUES (?, ?, ?, ?, ?)`,
        [cupom.codigo, cupom.tipoDesconto, cupom.desconto, cupom.valorMinimo, cupom.validade],
      );
    }

    // ---------- Promoções ----------
    for (const promocao of PROMOCOES) {
      await db.runAsync(
        'INSERT INTO promocoes (titulo, descricao, desconto, produto_id) VALUES (?, ?, ?, ?)',
        [
          promocao.titulo,
          promocao.descricao,
          promocao.desconto,
          idsProdutos.get(promocao.produto) ?? null,
        ],
      );
    }
  });

  console.warn('[DB] Seed executado: usuários, categorias, produtos, cupons e promoções.');
}
