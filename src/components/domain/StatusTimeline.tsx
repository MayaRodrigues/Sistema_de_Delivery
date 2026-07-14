import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { FLUXO_ACOMPANHAMENTO } from '@/services/statusPedido';
import { brand, neutral, spacing, statusColors } from '@/theme';
import { StatusPedido, StatusPedidoLabel } from '@/types';

/** Ícone de cada etapa do fluxo. */
const ICONES: Record<StatusPedido, keyof typeof MaterialCommunityIcons.glyphMap> = {
  PENDENTE: 'clock-outline',
  CONFIRMADO: 'check-circle-outline',
  EM_PREPARO: 'chef-hat',
  PRONTO: 'bell-ring-outline',
  SAIU_PARA_ENTREGA: 'moped',
  ENTREGUE: 'home-heart',
  CANCELADO: 'close-circle-outline',
};

interface StatusTimelineProps {
  status: StatusPedido;
}

/**
 * Linha do tempo do pedido.
 *
 * Mostra as etapas já vencidas, a atual e as futuras — o cliente entende de
 * relance onde o pedido está e o que falta. As etapas vêm de
 * `FLUXO_ACOMPANHAMENTO` (o mesmo módulo que governa as transições), então
 * mudar a máquina de estados atualiza esta tela automaticamente.
 *
 * Pedido cancelado não tem linha do tempo: o fluxo foi interrompido, e exibir
 * etapas futuras que nunca virão seria mentir para o usuário.
 */
export function StatusTimeline({ status }: StatusTimelineProps) {
  if (status === StatusPedido.CANCELADO) {
    return (
      <View style={styles.cancelado}>
        <MaterialCommunityIcons name="close-circle" size={24} color={statusColors.CANCELADO} />
        <Text variant="titleSmall" style={styles.canceladoTexto}>
          Pedido cancelado
        </Text>
      </View>
    );
  }

  const indiceAtual = FLUXO_ACOMPANHAMENTO.indexOf(status);

  return (
    <View>
      {FLUXO_ACOMPANHAMENTO.map((etapa, indice) => {
        const concluida = indice < indiceAtual;
        const atual = indice === indiceAtual;
        const futura = indice > indiceAtual;

        const cor = futura ? neutral.outline : statusColors[etapa];
        const ultima = indice === FLUXO_ACOMPANHAMENTO.length - 1;

        return (
          <View key={etapa} style={styles.etapa}>
            <View style={styles.coluna}>
              <View
                style={[
                  styles.marcador,
                  { borderColor: cor, backgroundColor: atual ? cor : neutral.surface },
                ]}
              >
                <MaterialCommunityIcons
                  name={concluida ? 'check' : ICONES[etapa]}
                  size={14}
                  color={atual ? neutral.white : cor}
                />
              </View>

              {/* A linha vertical liga uma etapa à seguinte (a última não tem). */}
              {!ultima && <View style={[styles.linha, { backgroundColor: cor }]} />}
            </View>

            <Text
              variant="bodyMedium"
              style={[
                styles.rotulo,
                atual && styles.rotuloAtual,
                futura && styles.rotuloFuturo,
                atual && { color: cor },
              ]}
            >
              {StatusPedidoLabel[etapa]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  etapa: { flexDirection: 'row', gap: spacing.sm },
  coluna: { alignItems: 'center' },
  marcador: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linha: { width: 2, flex: 1, minHeight: 20 },
  rotulo: { color: neutral.onSurface, paddingBottom: spacing.md, paddingTop: spacing.xs },
  rotuloAtual: { fontWeight: '700' },
  rotuloFuturo: { color: neutral.onSurfaceVariant },
  cancelado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
  },
  canceladoTexto: { color: brand.error, fontWeight: '700' },
});
