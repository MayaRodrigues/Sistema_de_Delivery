import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { PedidoCard } from '@/components/domain';
import { AppHeader, EmptyState, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { usePedidoService } from '@/hooks/useServices';
import { useAuthStore } from '@/stores/authStore';
import { useConfirmar } from '@/stores/uiStore';
import { neutral, spacing } from '@/theme';

/**
 * Histórico de pedidos do cliente.
 *
 * `useFocusEffect` recarrega a lista sempre que a aba volta ao foco: o cliente
 * finaliza um pedido, volta para cá e o pedido novo já está lá — sem precisar
 * de "puxar para atualizar". É também como o avanço de status feito pela cozinha
 * aparece aqui.
 */
export default function MeusPedidosScreen() {
  const router = useRouter();
  const pedidoService = usePedidoService();
  const usuario = useAuthStore((estado) => estado.usuario);
  const sair = useAuthStore((estado) => estado.sair);
  const confirmar = useConfirmar();

  const carregarPedidos = useCallback(
    () => (usuario ? pedidoService.listarDoCliente(usuario.id) : Promise.resolve([])),
    [pedidoService, usuario],
  );

  const { dados: pedidos, carregando, erro, recarregar } = useAsync(carregarPedidos);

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

  return (
    <View style={styles.container}>
      <AppHeader
        titulo="Meus pedidos"
        subtitulo="Histórico e acompanhamento"
        acoes={[{ icone: 'logout', onPress: handleSair, rotuloAcessibilidade: 'Sair da conta' }]}
      />

      {carregando && !pedidos && <Loading telaCheia mensagem="Carregando pedidos..." />}

      {erro && (
        <EmptyState icone="alert-circle-outline" titulo="Erro ao carregar" descricao={erro} />
      )}

      {pedidos && (
        <FlatList
          data={pedidos}
          keyExtractor={(pedido) => String(pedido.id)}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <PedidoCard
              pedido={item}
              onPress={() => router.push(`/(cliente)/pedido/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icone="receipt"
              titulo="Você ainda não fez pedidos"
              descricao="Quando fizer seu primeiro pedido, ele aparecerá aqui."
              acao={{
                rotulo: 'Ver cardápio',
                onPress: () => router.push('/(cliente)/(tabs)/home'),
              }}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  lista: { padding: spacing.md, flexGrow: 1 },
});
