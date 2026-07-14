import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from 'react-native-paper';

import { AppButton, AppCard, AppHeader, EmptyState, Loading, RatingStars } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { usePedidoService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/stores/uiStore';
import { neutral, spacing } from '@/theme';
import { formatarMoeda } from '@/utils/format';

const MAX_COMENTARIO = 300;

/**
 * Avaliação do pedido — RN-08.
 *
 * A nota do PEDIDO é obrigatória; a do ENTREGADOR só aparece se houve
 * entregador atribuído (não faz sentido avaliar quem não existe). O botão fica
 * desabilitado até a nota obrigatória ser dada, em vez de deixar o usuário
 * enviar e receber um erro depois.
 *
 * As três regras (pedido é meu, está ENTREGUE, ainda não avaliado) são
 * garantidas pelo PedidoService — esta tela apenas as antecipa visualmente.
 */
export default function AvaliacaoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const pedidoService = usePedidoService();
  const mostrarToast = useToast();
  const usuario = useAuthStore((estado) => estado.usuario);

  const [notaPedido, setNotaPedido] = useState(0);
  const [notaEntregador, setNotaEntregador] = useState(0);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  const carregarPedido = useCallback(() => pedidoService.buscar(Number(id)), [pedidoService, id]);
  const { dados: pedido, carregando, erro } = useAsync(carregarPedido);

  async function handleEnviar() {
    if (!pedido || !usuario || notaPedido === 0) return;

    setEnviando(true);

    try {
      await pedidoService.avaliar(pedido.id, usuario, {
        notaPedido,
        notaEntregador: notaEntregador > 0 ? notaEntregador : null,
        comentario: comentario.trim() || null,
      });

      mostrarToast('Obrigado pela sua avaliação!', 'sucesso');

      // `replace`: voltar não deve trazer o usuário de volta ao formulário de
      // uma avaliação que ele já enviou.
      router.replace(`/(cliente)/pedido/${pedido.id}`);
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
      setEnviando(false);
    }
  }

  if (carregando) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Avaliar" voltar />
        <Loading telaCheia />
      </View>
    );
  }

  if (erro || !pedido) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Avaliar" voltar />
        <EmptyState
          icone="star-off"
          titulo="Não foi possível avaliar"
          descricao={erro ?? 'Pedido não encontrado.'}
          acao={{ rotulo: 'Voltar', onPress: () => router.back() }}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AppHeader titulo="Avaliar pedido" subtitulo={`Pedido #${pedido.id}`} voltar />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <AppCard>
          <Text variant="bodyMedium" style={styles.resumo}>
            {pedido.itens.length} {pedido.itens.length === 1 ? 'item' : 'itens'} ·{' '}
            {formatarMoeda(pedido.total)}
          </Text>
        </AppCard>

        <AppCard style={styles.bloco}>
          <Text variant="titleSmall" style={styles.pergunta}>
            Como foi seu pedido?
          </Text>
          <Text variant="bodySmall" style={styles.ajuda}>
            Avalie a comida e o atendimento do restaurante.
          </Text>

          <View style={styles.estrelas}>
            <RatingStars nota={notaPedido} onAlterar={setNotaPedido} />
          </View>
        </AppCard>

        {pedido.entregadorNome && (
          <AppCard style={styles.bloco}>
            <Text variant="titleSmall" style={styles.pergunta}>
              Como foi a entrega?
            </Text>
            <Text variant="bodySmall" style={styles.ajuda}>
              Entregue por {pedido.entregadorNome} (opcional).
            </Text>

            <View style={styles.estrelas}>
              <RatingStars nota={notaEntregador} onAlterar={setNotaEntregador} />
            </View>
          </AppCard>
        )}

        <AppCard style={styles.bloco}>
          <Text variant="titleSmall" style={styles.pergunta}>
            Quer deixar um comentário?
          </Text>

          <TextInput
            mode="outlined"
            placeholder="Conte como foi sua experiência..."
            value={comentario}
            onChangeText={setComentario}
            multiline
            numberOfLines={4}
            maxLength={MAX_COMENTARIO}
            style={styles.comentario}
          />

          <Text variant="bodySmall" style={styles.contador}>
            {comentario.length}/{MAX_COMENTARIO}
          </Text>
        </AppCard>
      </ScrollView>

      <View style={styles.rodape}>
        <AppButton
          variante="primario"
          bloco
          icon="send"
          onPress={handleEnviar}
          loading={enviando}
          // Nota do pedido é obrigatória: melhor desabilitar do que aceitar e
          // devolver erro.
          disabled={notaPedido === 0 || enviando}
        >
          Enviar avaliação
        </AppButton>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  resumo: { color: neutral.onSurfaceVariant },
  bloco: { marginTop: spacing.md },
  pergunta: { fontWeight: '700', color: neutral.onSurface },
  ajuda: { color: neutral.onSurfaceVariant, marginTop: 2 },
  estrelas: { alignItems: 'center', marginTop: spacing.md },
  comentario: { backgroundColor: neutral.surface, marginTop: spacing.sm },
  contador: { alignSelf: 'flex-end', color: neutral.onSurfaceVariant, marginTop: spacing.xs },
  rodape: {
    padding: spacing.md,
    backgroundColor: neutral.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: neutral.outline,
  },
});
