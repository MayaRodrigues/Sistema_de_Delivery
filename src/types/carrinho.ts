/**
 * Item do carrinho.
 *
 * Note que ele NÃO é um `Produto`: guarda um SNAPSHOT do preço e do nome no
 * momento em que foi adicionado (RN-10). Se o admin reajustar o preço enquanto
 * o cliente decide, o carrinho mantém o valor que foi mostrado a ele.
 *
 * O `id` é do item no carrinho, não do produto: o mesmo produto pode aparecer
 * duas vezes com observações diferentes ("sem cebola" e "bem passado") — são
 * linhas distintas do pedido.
 */
export interface ItemCarrinho {
  /** Identificador local do item (`produtoId` + observação normalizada). */
  id: string;
  produtoId: number;
  nome: string;
  precoUnitario: number;
  quantidade: number;
  observacao: string | null;
  imagem: string | null;
  /** Ícone da categoria — usado como placeholder quando não há imagem. */
  categoriaIcone: string | null;
}
