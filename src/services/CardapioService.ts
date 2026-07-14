import type { ICategoriaRepository } from '@/repositories/ICategoriaRepository';
import type { FiltroProdutos, IProdutoRepository } from '@/repositories/IProdutoRepository';
import type { Categoria, ProdutoListado } from '@/types';

import { ProdutoNaoEncontradoError } from './errors';

/**
 * Cardápio: catálogo visível ao cliente.
 *
 * A regra que este serviço adiciona sobre o repositório é a de VISIBILIDADE:
 * produto inativo não é erro de banco, é produto que o cliente não pode pedir.
 * Se a tela consultasse o repositório direto, cada tela teria de lembrar disso.
 */
export class CardapioService {
  constructor(
    private readonly produtos: IProdutoRepository,
    private readonly categorias: ICategoriaRepository,
  ) {}

  async listarCategorias(): Promise<Categoria[]> {
    return this.categorias.listarAtivas();
  }

  async listarProdutos(filtro: FiltroProdutos = {}): Promise<ProdutoListado[]> {
    return this.produtos.listar(filtro);
  }

  /** @throws ProdutoNaoEncontradoError se não existir OU estiver inativo. */
  async buscarProduto(id: number): Promise<ProdutoListado> {
    const produto = await this.produtos.buscarPorId(id);

    if (!produto || !produto.ativo) throw new ProdutoNaoEncontradoError();

    return produto;
  }

  /** Preço final considerando a promoção ativa — usado ao adicionar ao carrinho. */
  calcularPrecoFinal(produto: ProdutoListado): number {
    if (!produto.descontoPromocional) return produto.preco;

    const precoComDesconto = produto.preco * (1 - produto.descontoPromocional / 100);
    return Math.round(precoComDesconto * 100) / 100;
  }
}
