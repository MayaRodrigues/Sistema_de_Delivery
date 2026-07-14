import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { BarraCarrinho, CategoriaChips, ProductCard } from '@/components/domain';
import { AppHeader, EmptyState, Loading, SearchBar } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useDebounce } from '@/hooks/useDebounce';
import { useCardapioService } from '@/hooks/useServices';
import { CarrinhoService } from '@/services/CarrinhoService';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore, useSubtotal } from '@/stores/cartStore';
import { useConfirmar, useToast } from '@/stores/uiStore';
import { brand, neutral, radius, spacing } from '@/theme';
import type { ProdutoListado } from '@/types';
import { formatarMoeda } from '@/utils/format';

/**
 * Cardápio (home do cliente).
 *
 * Busca, filtro por categoria e listagem. A busca passa pelo `useDebounce`:
 * digitar "pizza" dispara UMA consulta ao SQLite, não cinco.
 *
 * O filtro é aplicado no SQL (WHERE), não em memória: filtrar um array em JS
 * funcionaria com 15 produtos e degradaria com 500 — e o banco já tem índice em
 * `categoria_id` justamente para isso.
 */
export default function HomeScreen() {
  const router = useRouter();
  const cardapio = useCardapioService();
  const mostrarToast = useToast();

  const sair = useAuthStore((estado) => estado.sair);
  const confirmar = useConfirmar();
  const adicionar = useCartStore((estado) => estado.adicionar);
  const subtotal = useSubtotal();

  const [busca, setBusca] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | null>(null);

  const buscaComDebounce = useDebounce(busca, 300);

  async function handleSair() {
    const confirmado = await confirmar({
      titulo: 'Sair da conta?',
      mensagem: 'Você precisará entrar novamente para acessar o login.',
      textoConfirmar: 'Sair',
      destrutivo: true,
    });

    if (confirmado) await sair();
  }

  const carregarCategorias = useCallback(() => cardapio.listarCategorias(), [cardapio]);
  const { dados: categorias } = useAsync(carregarCategorias);

  // A consulta é refeita sempre que a busca (já com debounce) ou a categoria
  // mudam — o `useAsync` cancela o resultado da consulta anterior se ela chegar
  // atrasada, evitando que a lista pisque com dados de um filtro antigo.
  const carregarProdutos = useCallback(
    () => cardapio.listarProdutos({ busca: buscaComDebounce, categoriaId }),
    [cardapio, buscaComDebounce, categoriaId],
  );
  const { dados: produtos, carregando, erro } = useAsync(carregarProdutos);

  const faltaFreteGratis = CarrinhoService.faltaParaFreteGratis(subtotal);

  function adicionarAoCarrinho(produto: ProdutoListado) {
    adicionar({
      produtoId: produto.id,
      nome: produto.nome,
      // Preço COM a promoção já aplicada e congelado neste instante (RN-10).
      precoUnitario: cardapio.calcularPrecoFinal(produto),
      quantidade: 1,
      observacao: null,
      imagem: produto.imagem,
      categoriaIcone: produto.categoriaIcone,
    });

    mostrarToast(`${produto.nome} adicionado ao carrinho`, 'sucesso');
  }

  return (
    <View style={styles.container}>
      <AppHeader
        titulo="Olá, cliente"
        subtitulo="O que vai pedir hoje?"
        acoes={[{ icone: 'logout', onPress: handleSair, rotuloAcessibilidade: 'Sair da conta' }]}
      />

      <View style={styles.busca}>
        <SearchBar valor={busca} onChange={setBusca} placeholder="Buscar no cardápio..." />
      </View>

      <CategoriaChips
        categorias={categorias ?? []}
        selecionada={categoriaId}
        onSelecionar={setCategoriaId}
      />

      {subtotal > 0 && faltaFreteGratis > 0 && (
        <View style={styles.avisoFrete}>
          <Text variant="bodySmall" style={styles.avisoFreteTexto}>
            Faltam {formatarMoeda(faltaFreteGratis)} para o frete grátis 🛵
          </Text>
        </View>
      )}

      {carregando && <Loading telaCheia mensagem="Carregando cardápio..." />}

      {erro && (
        <EmptyState
          icone="alert-circle-outline"
          titulo="Não foi possível carregar"
          descricao={erro}
        />
      )}

      {produtos && (
        <FlatList
          data={produtos}
          keyExtractor={(produto) => String(produto.id)}
          contentContainerStyle={styles.lista}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <ProductCard
              produto={item}
              categoriaIcone={item.categoriaIcone}
              promocao={item.descontoPromocional}
              onPress={() => router.push(`/(cliente)/produto/${item.id}`)}
              onAdicionar={() => adicionarAoCarrinho(item)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icone="magnify"
              titulo="Nenhum produto encontrado"
              descricao={
                busca
                  ? `Não achamos nada para "${busca}". Tente outro termo.`
                  : 'Esta categoria ainda não tem produtos disponíveis.'
              }
            />
          }
        />
      )}

      <BarraCarrinho />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  busca: { paddingHorizontal: spacing.md, paddingTop: spacing.md },
  avisoFrete: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: brand.secondaryLight,
  },
  avisoFreteTexto: { color: neutral.onSurface, textAlign: 'center' },
  // O padding inferior reserva espaço para a BarraCarrinho não cobrir o último card.
  lista: { padding: spacing.md, paddingBottom: 96, flexGrow: 1 },
});
