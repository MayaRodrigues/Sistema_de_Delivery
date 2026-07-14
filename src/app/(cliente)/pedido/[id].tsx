import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Divider, Text } from 'react-native-paper';

import { StatusBadge, StatusTimeline } from '@/components/domain';
import { AppButton, AppCard, AppHeader, EmptyState, Loading, RatingStars } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { usePedidoService } from '@/hooks/useServices';
import { CANCELAMENTO_CLIENTE_PERMITIDO } from '@/services/statusPedido';
import { mensagemDeErro } from '@/services/errors';
import { useAuthStore } from '@/stores/authStore';
import { useConfirmar, useToast } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';
import { FormaPagamentoLabel, StatusPedido, type PedidoItemDetalhado } from '@/types';
import { formatarDataHora, formatarMoeda } from '@/utils/format';

/**
 * Detalhes e acompanhamento do pedido.
 *
 * É a tela para onde o cliente é levado após finalizar a compra e a que ele
 * reabre para saber "onde está minha comida". Concentra: linha do tempo do
 * status, itens congelados (com o preço da época), endereço snapshot, e as
 * ações disponíveis conforme o status (cancelar ou avaliar).
 */
export default function DetalhesPedidoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const pedidoService = usePedidoService();
  const mostrarToast = useToast();
  const confirmar = useConfirmar();
  const usuario = useAuthStore((estado) => estado.usuario);

  const carregarPedido = useCallback(
    () => pedidoService.buscar(Number(id)),
    [pedidoService, id],
  );
  const { dados: pedido, carregando, erro, recarregar } = useAsync(carregarPedido);

  async function handleCancelar() {
    if (!pedido || !usuario) return;

    const confirmado = await confirmar({
      titulo: 'Cancelar pedido?',
      mensagem: 'Esta ação não pode ser desfeita.',
      textoConfirmar: 'Cancelar pedido',
      textoCancelar: 'Voltar',
      destrutivo: true,
    });

    if (!confirmado) return;

    try {
      // A permissão real é decidida pelo PedidoService (RN-07): a UI só esconde
      // o botão, ela não é a guardiã da regra.
      await pedidoService.cancelar(pedido.id, usuario);
      mostrarToast('Pedido cancelado', 'info');
      recarregar();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  if (carregando) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Pedido" voltar />
        <Loading telaCheia />
      </View>
    );
  }

  if (erro || !pedido) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Pedido" voltar />
        <EmptyState
          icone="receipt"
          titulo="Pedido não encontrado"
          descricao={erro ?? 'Este pedido não existe.'}
          acao={{ rotulo: 'Ver meus pedidos', onPress: () => router.replace('/(cliente)/(tabs)/pedidos') }}
        />
      </View>
    );
  }

  const podeCancelar = CANCELAMENTO_CLIENTE_PERMITIDO.includes(pedido.status);
  const podeAvaliar = pedido.status === StatusPedido.ENTREGUE && !pedido.avaliacao;

  return (
    <View style={styles.container}>
      <AppHeader
        titulo={`Pedido #${pedido.id}`}
        subtitulo={formatarDataHora(pedido.data)}
        voltar
        acoes={[
          { icone: 'refresh', onPress: recarregar, rotuloAcessibilidade: 'Atualizar status' },
        ]}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <AppCard>
          <View style={styles.statusTopo}>
            <Text variant="titleSmall" style={styles.tituloSecao}>
              Acompanhamento
            </Text>
            <StatusBadge status={pedido.status} compacto />
          </View>

          <Divider style={styles.divisor} />

          <StatusTimeline status={pedido.status} />

          {pedido.entregadorNome && (
            <View style={styles.entregador}>
              <MaterialCommunityIcons name="moped" size={18} color={brand.primary} />
              <Text variant="bodyMedium">
                Entregador: <Text style={styles.negrito}>{pedido.entregadorNome}</Text>
              </Text>
            </View>
          )}
        </AppCard>

        <Text variant="titleSmall" style={styles.secao}>
          Itens
        </Text>

        <AppCard>
          {pedido.itens.map((item, indice) => (
            <View key={item.id}>
              <ItemPedido item={item} />
              {indice < pedido.itens.length - 1 && <Divider style={styles.divisorItem} />}
            </View>
          ))}
        </AppCard>

        <Text variant="titleSmall" style={styles.secao}>
          Pagamento
        </Text>

        <AppCard>
          <Linha rotulo="Subtotal" valor={formatarMoeda(pedido.subtotal)} />
          <Linha
            rotulo="Taxa de entrega"
            valor={pedido.taxaEntrega === 0 ? 'Grátis' : formatarMoeda(pedido.taxaEntrega)}
          />
          {pedido.desconto > 0 && (
            <Linha rotulo="Desconto" valor={`- ${formatarMoeda(pedido.desconto)}`} destaque />
          )}

          <Divider style={styles.divisor} />

          <View style={styles.linha}>
            <Text variant="titleMedium" style={styles.negrito}>
              Total
            </Text>
            <Text variant="titleLarge" style={styles.total}>
              {formatarMoeda(pedido.total)}
            </Text>
          </View>

          <Text variant="bodySmall" style={styles.formaPagamento}>
            Pago com {FormaPagamentoLabel[pedido.formaPagamento]}
          </Text>
        </AppCard>

        <Text variant="titleSmall" style={styles.secao}>
          Entrega
        </Text>

        <AppCard>
          {/* Snapshot: o endereço como estava NA COMPRA (RN-10). Editar o perfil
              depois não reescreve o histórico. */}
          <Text variant="bodyMedium">{pedido.enderecoSnapshot}</Text>
        </AppCard>

        {pedido.avaliacao && (
          <>
            <Text variant="titleSmall" style={styles.secao}>
              Sua avaliação
            </Text>

            <AppCard>
              <View style={styles.notaLinha}>
                <Text variant="bodyMedium">Pedido</Text>
                <RatingStars nota={pedido.avaliacao.notaPedido} tamanho={20} />
              </View>

              {pedido.avaliacao.notaEntregador && (
                <View style={styles.notaLinha}>
                  <Text variant="bodyMedium">Entregador</Text>
                  <RatingStars nota={pedido.avaliacao.notaEntregador} tamanho={20} />
                </View>
              )}

              {pedido.avaliacao.comentario && (
                <Text variant="bodySmall" style={styles.comentario}>
                  &quot;{pedido.avaliacao.comentario}&quot;
                </Text>
              )}
            </AppCard>
          </>
        )}

        {podeAvaliar && (
          <AppButton
            variante="primario"
            bloco
            icon="star"
            style={styles.acao}
            onPress={() => router.push(`/(cliente)/avaliacao/${pedido.id}`)}
          >
            Avaliar pedido
          </AppButton>
        )}

        {podeCancelar && (
          <AppButton variante="perigo" bloco icon="close" style={styles.acao} onPress={handleCancelar}>
            Cancelar pedido
          </AppButton>
        )}
      </ScrollView>
    </View>
  );
}

function ItemPedido({ item }: { item: PedidoItemDetalhado }) {
  return (
    <View style={styles.item}>
      <View style={styles.quantidade}>
        <Text variant="labelLarge" style={styles.quantidadeTexto}>
          {item.quantidade}×
        </Text>
      </View>

      <View style={styles.itemInfo}>
        <Text variant="bodyLarge" style={styles.negrito}>
          {item.produtoNome}
        </Text>

        {item.observacao && (
          <Text variant="bodySmall" style={styles.observacao}>
            Obs.: {item.observacao}
          </Text>
        )}
      </View>

      {/* Preço congelado na compra (RN-10) — não o preço atual do cardápio. */}
      <Text variant="bodyMedium" style={styles.itemPreco}>
        {formatarMoeda(item.precoUnitario * item.quantidade)}
      </Text>
    </View>
  );
}

function Linha({
  rotulo,
  valor,
  destaque = false,
}: {
  rotulo: string;
  valor: string;
  destaque?: boolean;
}) {
  return (
    <View style={styles.linha}>
      <Text variant="bodyMedium" style={styles.rotulo}>
        {rotulo}
      </Text>
      <Text variant="bodyMedium" style={destaque ? styles.destaque : undefined}>
        {valor}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  statusTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloSecao: { fontWeight: '700' },
  secao: {
    fontWeight: '700',
    color: neutral.onSurface,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  divisor: { marginVertical: spacing.sm },
  divisorItem: { marginVertical: spacing.sm },
  entregador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  quantidade: {
    minWidth: 32,
    paddingVertical: 2,
    alignItems: 'center',
    borderRadius: 6,
    backgroundColor: brand.primaryLight,
  },
  quantidadeTexto: { color: brand.primary, fontWeight: '700' },
  itemInfo: { flex: 1 },
  observacao: { color: neutral.onSurfaceVariant, fontStyle: 'italic' },
  itemPreco: { fontWeight: '600' },
  linha: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
  rotulo: { color: neutral.onSurfaceVariant },
  destaque: { color: brand.success, fontWeight: '700' },
  negrito: { fontWeight: '700' },
  total: { fontWeight: '700', color: brand.primary },
  formaPagamento: { color: neutral.onSurfaceVariant, marginTop: spacing.xs },
  notaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  comentario: {
    color: neutral.onSurfaceVariant,
    fontStyle: 'italic',
    marginTop: spacing.xs,
  },
  acao: { marginTop: spacing.md },
});
