import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image, StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import { AppCard } from '@/components/ui/AppCard';
import { brand, neutral, radius, spacing } from '@/theme';
import type { Produto } from '@/types';
import { formatarMoeda, truncar } from '@/utils/format';

interface ProductCardProps {
  produto: Produto;
  /** Ícone da categoria — usado no placeholder quando o produto não tem imagem. */
  categoriaIcone?: string | null;
  /** Percentual de desconto ativo; exibe a fita de promoção. */
  promocao?: number | null;
  onPress: () => void;
  /** Adiciona 1 unidade direto da lista, sem abrir a tela de detalhes. */
  onAdicionar?: () => void;
}

/**
 * Card de produto do cardápio.
 *
 * Layout horizontal (imagem à esquerda, texto à direita): permite ~5 produtos
 * visíveis por tela contra ~2 de um card vertical — em um cardápio, escanear
 * rápido vale mais que imagem grande.
 *
 * Quando o produto não tem imagem, mostramos o ícone da categoria sobre um
 * fundo da marca. É uma decisão deliberada: um app de banco local não deve
 * depender de imagens remotas para não quebrar offline (ver Fase 3).
 */
export function ProductCard({
  produto,
  categoriaIcone,
  promocao,
  onPress,
  onAdicionar,
}: ProductCardProps) {
  const temDesconto = !!promocao && promocao > 0;
  const precoFinal = temDesconto ? produto.preco * (1 - promocao / 100) : produto.preco;

  return (
    <AppCard onPress={onPress} style={styles.card}>
      <View style={styles.linha}>
        <View style={styles.imagemContainer}>
          {produto.imagem ? (
            <Image source={{ uri: produto.imagem }} style={styles.imagem} resizeMode="cover" />
          ) : (
            <MaterialCommunityIcons
              name={(categoriaIcone ?? 'food') as never}
              size={36}
              color={brand.primary}
            />
          )}

          {temDesconto && (
            <View style={styles.fita}>
              <Text variant="labelSmall" style={styles.fitaTexto}>
                -{promocao}%
              </Text>
            </View>
          )}
        </View>

        <View style={styles.conteudo}>
          <Text variant="titleSmall" style={styles.nome} numberOfLines={1}>
            {produto.nome}
          </Text>

          {produto.descricao && (
            <Text variant="bodySmall" style={styles.descricao} numberOfLines={2}>
              {truncar(produto.descricao, 70)}
            </Text>
          )}

          <View style={styles.rodape}>
            <View style={styles.precos}>
              <Text variant="titleMedium" style={styles.preco}>
                {formatarMoeda(precoFinal)}
              </Text>

              {temDesconto && (
                <Text variant="bodySmall" style={styles.precoOriginal}>
                  {formatarMoeda(produto.preco)}
                </Text>
              )}
            </View>

            {onAdicionar && (
              <IconButton
                icon="plus"
                size={18}
                mode="contained"
                containerColor={brand.primary}
                iconColor={neutral.white}
                onPress={onAdicionar}
                accessibilityLabel={`Adicionar ${produto.nome} ao carrinho`}
                style={styles.botaoAdicionar}
              />
            )}
          </View>
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm },
  linha: { flexDirection: 'row', gap: spacing.md },
  imagemContainer: {
    width: 88,
    height: 88,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.primaryLight,
    overflow: 'hidden',
  },
  imagem: { width: '100%', height: '100%' },
  fita: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: brand.secondary,
    paddingVertical: 2,
  },
  fitaTexto: { color: neutral.white, fontWeight: '700' },
  conteudo: { flex: 1, justifyContent: 'space-between' },
  nome: { fontWeight: '700', color: neutral.onSurface },
  descricao: { color: neutral.onSurfaceVariant, marginTop: 2 },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  precos: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
  preco: { fontWeight: '700', color: brand.primary },
  precoOriginal: {
    color: neutral.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  botaoAdicionar: { margin: 0 },
});
