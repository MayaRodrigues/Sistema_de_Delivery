import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from 'react-native-paper';

import { AppButton, AppHeader, EmptyState, Loading, QuantitySelector } from '@/components/ui';
import { REGRAS_PEDIDO } from '@/constants/pedido';
import { useAsync } from '@/hooks/useAsync';
import { useCardapioService } from '@/hooks/useServices';
import { useCartStore } from '@/stores/cartStore';
import { useToast } from '@/stores/uiStore';
import { brand, neutral, radius, spacing } from '@/theme';
import { formatarMoeda } from '@/utils/format';

/** Limite da observação: a cozinha imprime esse texto no comanda. */
const MAX_OBSERVACAO = 140;

/**
 * Detalhes do produto e personalização.
 *
 * O botão de adicionar mostra o total da linha (preço × quantidade) em vez de
 * só "Adicionar": o usuário confirma quanto vai gastar antes de tocar.
 */
export default function ProdutoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const cardapio = useCardapioService();
  const mostrarToast = useToast();
  const adicionar = useCartStore((estado) => estado.adicionar);

  const [quantidade, setQuantidade] = useState(1);
  const [observacao, setObservacao] = useState('');

  const carregarProduto = useCallback(() => cardapio.buscarProduto(Number(id)), [cardapio, id]);
  const { dados: produto, carregando, erro } = useAsync(carregarProduto);

  if (carregando) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Produto" voltar />
        <Loading telaCheia />
      </View>
    );
  }

  if (erro || !produto) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Produto" voltar />
        <EmptyState
          icone="food-off-outline"
          titulo="Produto indisponível"
          descricao={erro ?? 'Este produto não está mais no cardápio.'}
          acao={{ rotulo: 'Voltar ao cardápio', onPress: () => router.back() }}
        />
      </View>
    );
  }

  const precoFinal = cardapio.calcularPrecoFinal(produto);
  const totalLinha = precoFinal * quantidade;
  const temPromocao = !!produto.descontoPromocional;

  function handleAdicionar() {
    if (!produto) return;

    adicionar({
      produtoId: produto.id,
      nome: produto.nome,
      precoUnitario: precoFinal,
      quantidade,
      // Observação vazia vira `null`: string vazia e "sem observação" são a
      // mesma coisa, e null é o que o banco espera.
      observacao: observacao.trim() || null,
      imagem: produto.imagem,
      categoriaIcone: produto.categoriaIcone,
    });

    mostrarToast(`${quantidade}× ${produto.nome} no carrinho`, 'sucesso');
    router.back();
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AppHeader titulo={produto.categoriaNome} voltar />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.imagem}>
          {produto.imagem ? (
            <Image source={{ uri: produto.imagem }} style={styles.imagemReal} resizeMode="cover" />
          ) : (
            <MaterialCommunityIcons
              name={(produto.categoriaIcone ?? 'food') as never}
              size={88}
              color={brand.primary}
            />
          )}

          {temPromocao && (
            <View style={styles.selo}>
              <Text variant="labelLarge" style={styles.seloTexto}>
                -{produto.descontoPromocional}% OFF
              </Text>
            </View>
          )}
        </View>

        <Text variant="headlineSmall" style={styles.nome}>
          {produto.nome}
        </Text>

        {produto.descricao && (
          <Text variant="bodyMedium" style={styles.descricao}>
            {produto.descricao}
          </Text>
        )}

        <View style={styles.precos}>
          <Text variant="headlineSmall" style={styles.preco}>
            {formatarMoeda(precoFinal)}
          </Text>

          {temPromocao && (
            <Text variant="titleMedium" style={styles.precoOriginal}>
              {formatarMoeda(produto.preco)}
            </Text>
          )}
        </View>

        <Text variant="titleSmall" style={styles.secao}>
          Alguma observação?
        </Text>

        <TextInput
          mode="outlined"
          placeholder="Ex.: sem cebola, ponto da carne, embalar separado..."
          value={observacao}
          onChangeText={setObservacao}
          multiline
          numberOfLines={3}
          maxLength={MAX_OBSERVACAO}
          style={styles.observacao}
        />
        <Text variant="bodySmall" style={styles.contador}>
          {observacao.length}/{MAX_OBSERVACAO}
        </Text>

        <Text variant="titleSmall" style={styles.secao}>
          Quantidade
        </Text>

        <QuantitySelector
          quantidade={quantidade}
          onAlterar={setQuantidade}
          maximo={REGRAS_PEDIDO.QUANTIDADE_MAXIMA_ITEM}
        />
      </ScrollView>

      <View style={styles.rodape}>
        <AppButton variante="primario" bloco icon="cart-plus" onPress={handleAdicionar}>
          {`Adicionar • ${formatarMoeda(totalLinha)}`}
        </AppButton>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  imagem: {
    height: 200,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.primaryLight,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  imagemReal: { width: '100%', height: '100%' },
  selo: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: brand.secondary,
  },
  seloTexto: { color: neutral.white, fontWeight: '700' },
  nome: { fontWeight: '700', color: neutral.onSurface },
  descricao: { color: neutral.onSurfaceVariant, marginTop: spacing.xs },
  precos: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  preco: { fontWeight: '700', color: brand.primary },
  precoOriginal: {
    color: neutral.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  secao: {
    fontWeight: '700',
    color: neutral.onSurface,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  observacao: { backgroundColor: neutral.surface },
  contador: {
    alignSelf: 'flex-end',
    color: neutral.onSurfaceVariant,
    marginTop: spacing.xs,
  },
  rodape: {
    padding: spacing.md,
    backgroundColor: neutral.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: neutral.outline,
  },
});
