import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image, StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import { AppCard } from '@/components/ui/AppCard';
import { QuantitySelector } from '@/components/ui/QuantitySelector';
import { brand, neutral, radius, spacing } from '@/theme';
import type { ItemCarrinho } from '@/types';
import { formatarMoeda } from '@/utils/format';

interface CartItemProps {
  item: ItemCarrinho;
  onAlterarQuantidade: (novaQuantidade: number) => void;
  onRemover: () => void;
}

/**
 * Linha do carrinho.
 *
 * Mostra o subtotal DA LINHA (preço unitário × quantidade), não só o preço do
 * produto: é a informação que o usuário procura ao conferir o carrinho.
 *
 * A remoção é um botão próprio (lixeira) — e não "diminuir até zero" — porque
 * excluir por acidente é bem mais irritante do que dar um toque a mais.
 */
export function CartItem({ item, onAlterarQuantidade, onRemover }: CartItemProps) {
  const subtotalLinha = item.precoUnitario * item.quantidade;

  return (
    <AppCard style={styles.card}>
      <View style={styles.linha}>
        <View style={styles.imagemContainer}>
          {item.imagem ? (
            <Image source={{ uri: item.imagem }} style={styles.imagem} resizeMode="cover" />
          ) : (
            <MaterialCommunityIcons
              name={(item.categoriaIcone ?? 'food') as never}
              size={28}
              color={brand.primary}
            />
          )}
        </View>

        <View style={styles.conteudo}>
          <View style={styles.topo}>
            <Text variant="titleSmall" style={styles.nome} numberOfLines={1}>
              {item.nome}
            </Text>

            <IconButton
              icon="trash-can-outline"
              size={18}
              iconColor={brand.error}
              onPress={onRemover}
              accessibilityLabel={`Remover ${item.nome} do carrinho`}
              style={styles.botaoRemover}
            />
          </View>

          {item.observacao && (
            <Text variant="bodySmall" style={styles.observacao} numberOfLines={2}>
              Obs.: {item.observacao}
            </Text>
          )}

          <View style={styles.rodape}>
            <QuantitySelector
              quantidade={item.quantidade}
              onAlterar={onAlterarQuantidade}
              compacto
            />

            <View style={styles.precos}>
              <Text variant="titleSmall" style={styles.subtotal}>
                {formatarMoeda(subtotalLinha)}
              </Text>

              {item.quantidade > 1 && (
                <Text variant="bodySmall" style={styles.unitario}>
                  {formatarMoeda(item.precoUnitario)} cada
                </Text>
              )}
            </View>
          </View>
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm },
  linha: { flexDirection: 'row', gap: spacing.sm },
  imagemContainer: {
    width: 64,
    height: 64,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.primaryLight,
    overflow: 'hidden',
  },
  imagem: { width: '100%', height: '100%' },
  conteudo: { flex: 1 },
  topo: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  nome: { flex: 1, fontWeight: '700', color: neutral.onSurface },
  botaoRemover: { margin: 0, marginTop: -spacing.xs },
  observacao: { color: neutral.onSurfaceVariant, fontStyle: 'italic' },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  precos: { alignItems: 'flex-end' },
  subtotal: { fontWeight: '700', color: brand.primary },
  unitario: { color: neutral.onSurfaceVariant },
});
