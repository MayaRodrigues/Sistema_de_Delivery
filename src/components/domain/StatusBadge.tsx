import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { neutral, radius, spacing, statusColors } from '@/theme';
import { StatusPedidoLabel, type StatusPedido } from '@/types';

/** Ícone que representa cada etapa do pedido. */
const ICONES: Record<StatusPedido, string> = {
  PENDENTE: '🕐',
  CONFIRMADO: '✓',
  EM_PREPARO: '👨‍🍳',
  PRONTO: '🔔',
  SAIU_PARA_ENTREGA: '🛵',
  ENTREGUE: '✅',
  CANCELADO: '✕',
};

interface StatusBadgeProps {
  status: StatusPedido;
  compacto?: boolean;
}

/**
 * Badge de status do pedido.
 *
 * A cor vem de `statusColors` (tema), nunca de um hex solto na tela — assim o
 * "Em preparo" é roxo em qualquer lugar do app: no histórico do cliente, na
 * fila da cozinha e no dashboard do admin.
 *
 * O texto exibido vem de `StatusPedidoLabel`: a UI mostra "Saiu para entrega",
 * jamais o valor cru `SAIU_PARA_ENTREGA` do banco.
 */
export function StatusBadge({ status, compacto = false }: StatusBadgeProps) {
  const cor = statusColors[status];

  return (
    <View
      style={[
        styles.badge,
        compacto && styles.compacto,
        // Fundo translúcido + texto na cor cheia: contraste alto sem "gritar".
        { backgroundColor: `${cor}1A`, borderColor: cor },
      ]}
    >
      <Text
        variant={compacto ? 'labelSmall' : 'labelMedium'}
        style={[styles.texto, { color: cor }]}
      >
        {ICONES[status]} {StatusPedidoLabel[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: neutral.surfaceVariant,
  },
  compacto: { paddingVertical: 2, paddingHorizontal: spacing.xs },
  texto: { fontWeight: '700' },
});
