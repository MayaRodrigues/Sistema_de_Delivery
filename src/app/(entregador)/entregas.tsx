import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Button, Chip, Text } from 'react-native-paper';

import { StatusBadge } from '@/components/domain';
import { AppHeader, EmptyState, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { usePedidoService } from '@/hooks/useServices';
import { proximoStatus } from '@/services/statusPedido';
import { useAuthStore } from '@/stores/authStore';
import { useConfirmar } from '@/stores/uiStore';
import { useToast } from '@/stores/uiStore';
import { brand, neutral, radius, spacing } from '@/theme';
import { StatusPedido, StatusPedidoLabel, type PedidoListado } from '@/types';
import { formatarDataHora, formatarMoeda } from '@/utils/format';

export default function EntregasScreen() {
  const pedidoService = usePedidoService();
  const usuario = useAuthStore((estado) => estado.usuario);
  const sair = useAuthStore((estado) => estado.sair);
  const confirmar = useConfirmar();
  const mostrarToast = useToast();
  const [atualizandoId, setAtualizandoId] = useState<number | null>(null);

  const carregarEntregas = useCallback(() => {
    if (!usuario) return Promise.resolve([] as PedidoListado[]);

    return pedidoService.listarPorStatus([StatusPedido.PRONTO, StatusPedido.SAIU_PARA_ENTREGA]);
  }, [pedidoService, usuario]);

  const { dados: entregas, carregando, erro, recarregar } = useAsync(carregarEntregas);

  useFocusEffect(
    useCallback(() => {
      recarregar();
    }, [recarregar]),
  );

  async function handleSair() {
    const confirmado = await confirmar({
      titulo: 'Sair da conta?',
      mensagem: 'Você precisará entrar novamente para acessar o login.',
      textoConfirmar: 'Sair',
      destrutivo: true,
    });

    if (confirmado) await sair();
  }

  async function avancarStatus(pedido: PedidoListado) {
    const proximo = proximoStatus(pedido.status);

    if (!proximo || !usuario) return;

    setAtualizandoId(pedido.id);

    try {
      await pedidoService.alterarStatus(pedido.id, proximo, usuario);
      mostrarToast(
        `Entrega #${pedido.id} atualizada para ${StatusPedidoLabel[proximo]}.`,
        'sucesso',
      );
      recarregar();
    } catch (erro) {
      const mensagem =
        erro instanceof Error ? erro.message : 'Não foi possível atualizar a entrega.';
      mostrarToast(mensagem, 'erro');
    } finally {
      setAtualizandoId(null);
    }
  }

  return (
    <View style={styles.container}>
      <AppHeader
        titulo="Minhas entregas"
        subtitulo="Fila de saída e entrega"
        acoes={[{ icone: 'logout', onPress: handleSair, rotuloAcessibilidade: 'Sair da conta' }]}
      />

      {carregando && !entregas && <Loading telaCheia mensagem="Carregando entregas..." />}

      {erro && (
        <EmptyState icone="alert-circle-outline" titulo="Erro ao carregar" descricao={erro} />
      )}

      {entregas && (
        <FlatList
          data={entregas}
          keyExtractor={(pedido) => String(pedido.id)}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => {
            const proximo = proximoStatus(item.status);
            const podeAvancar = !!proximo;

            return (
              <View style={styles.card}>
                <View style={styles.topo}>
                  <View style={styles.tituloGrupo}>
                    <Text variant="titleMedium" style={styles.numero}>
                      Pedido #{item.id}
                    </Text>
                    <Text variant="bodySmall" style={styles.data}>
                      {formatarDataHora(item.data)}
                    </Text>
                  </View>
                  <StatusBadge status={item.status} compacto />
                </View>

                <View style={styles.metadados}>
                  <Chip compact style={styles.chipStatus}>
                    {StatusPedidoLabel[item.status]}
                  </Chip>
                  <Text variant="bodyMedium" style={styles.resumo}>
                    {item.totalItens} {item.totalItens === 1 ? 'item' : 'itens'} •{' '}
                    {formatarMoeda(item.total)}
                  </Text>
                </View>

                {podeAvancar ? (
                  <Button
                    mode="contained"
                    loading={atualizandoId === item.id}
                    disabled={atualizandoId === item.id}
                    onPress={() => void avancarStatus(item)}
                    style={styles.botao}
                  >
                    {`Marcar como ${StatusPedidoLabel[proximo]}`}
                  </Button>
                ) : (
                  <Text variant="bodySmall" style={styles.aguardando}>
                    Entrega concluída.
                  </Text>
                )}
              </View>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icone="moped"
              titulo="Nenhuma entrega disponível"
              descricao="As entregas atribuídas a você aparecem aqui assim que estiverem prontas."
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: neutral.background,
  },
  lista: {
    padding: spacing.md,
    gap: spacing.sm,
    flexGrow: 1,
  },
  card: {
    backgroundColor: neutral.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  topo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  tituloGrupo: {
    flex: 1,
    gap: 2,
  },
  numero: {
    fontWeight: '700',
    color: neutral.onSurface,
  },
  data: {
    color: neutral.onSurfaceVariant,
  },
  metadados: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  chipStatus: {
    backgroundColor: brand.primaryLight,
  },
  resumo: {
    color: neutral.onSurfaceVariant,
    flexShrink: 1,
  },
  botao: {
    marginTop: spacing.xs,
  },
  aguardando: {
    color: neutral.onSurfaceVariant,
    fontStyle: 'italic',
  },
});
