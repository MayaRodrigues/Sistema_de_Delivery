import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { AppCard } from '@/components/ui/AppCard';
import { brand, neutral, spacing } from '@/theme';
import { StatusPedido, type PedidoListado } from '@/types';
import { formatarDataHora, formatarMoeda } from '@/utils/format';

import { StatusBadge } from './StatusBadge';

interface PedidoCardProps {
  pedido: PedidoListado;
  onPress: () => void;
}

/**
 * Card do histórico de pedidos.
 *
 * Destaca o "chamado para ação" que interessa: um pedido ENTREGUE e não
 * avaliado exibe o convite para avaliar — é a informação que faz o usuário
 * tocar no card.
 */
export function PedidoCard({ pedido, onPress }: PedidoCardProps) {
  const podeAvaliar = pedido.status === StatusPedido.ENTREGUE && !pedido.avaliado;

  return (
    <AppCard onPress={onPress} style={styles.card}>
      <View style={styles.topo}>
        <Text variant="titleSmall" style={styles.numero}>
          Pedido #{pedido.id}
        </Text>
        <StatusBadge status={pedido.status} compacto />
      </View>

      <Text variant="bodySmall" style={styles.data}>
        {formatarDataHora(pedido.data)}
      </Text>

      <View style={styles.rodape}>
        <Text variant="bodyMedium" style={styles.itens}>
          {pedido.totalItens} {pedido.totalItens === 1 ? 'item' : 'itens'}
        </Text>

        <Text variant="titleMedium" style={styles.total}>
          {formatarMoeda(pedido.total)}
        </Text>
      </View>

      {podeAvaliar && (
        <View style={styles.avaliar}>
          <MaterialCommunityIcons name="star-outline" size={16} color={brand.secondary} />
          <Text variant="bodySmall" style={styles.avaliarTexto}>
            Toque para avaliar este pedido
          </Text>
        </View>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  numero: { fontWeight: '700', color: neutral.onSurface },
  data: { color: neutral.onSurfaceVariant },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  itens: { color: neutral.onSurfaceVariant },
  total: { fontWeight: '700', color: brand.primary },
  avaliar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: neutral.outline,
  },
  avaliarTexto: { color: brand.secondary, fontWeight: '600' },
});
