import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';

import { useCartStore, useQuantidadeTotal, useSubtotal } from '@/stores/cartStore';
import { brand, neutral, radius, spacing } from '@/theme';
import { formatarMoeda } from '@/utils/format';

/**
 * Barra flutuante do carrinho, fixa na base do cardápio.
 *
 * Só aparece quando há itens — um carrinho vazio não merece ocupar espaço nem
 * chamar atenção. É o atalho que evita o usuário caçar o ícone do carrinho no
 * topo depois de adicionar cada produto.
 *
 * Assina `quantidade` e `subtotal` por SELETORES: alterar a observação de um
 * item não re-renderiza esta barra, porque nem o número nem o total mudaram.
 */
export function BarraCarrinho() {
  const router = useRouter();
  const quantidade = useQuantidadeTotal();
  const subtotal = useSubtotal();
  const vazio = useCartStore((estado) => estado.itens.length === 0);

  if (vazio) return null;

  return (
    <View style={styles.container}>
      <TouchableRipple
        onPress={() => router.push('/(cliente)/carrinho')}
        style={styles.barra}
        accessibilityRole="button"
        accessibilityLabel={`Ver carrinho com ${quantidade} ${quantidade === 1 ? 'item' : 'itens'}`}
      >
        <View style={styles.conteudo}>
          <View style={styles.contador}>
            <Text variant="labelLarge" style={styles.contadorTexto}>
              {quantidade}
            </Text>
          </View>

          <Text variant="titleSmall" style={styles.rotulo}>
            Ver carrinho
          </Text>

          <Text variant="titleSmall" style={styles.total}>
            {formatarMoeda(subtotal)}
          </Text>
        </View>
      </TouchableRipple>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
  },
  barra: {
    backgroundColor: brand.primary,
    borderRadius: radius.md,
    overflow: 'hidden',
    elevation: 4,
  },
  conteudo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  contador: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: neutral.white,
  },
  contadorTexto: { color: brand.primary, fontWeight: '700' },
  rotulo: { flex: 1, color: neutral.white, fontWeight: '700' },
  total: { color: neutral.white, fontWeight: '700' },
});
