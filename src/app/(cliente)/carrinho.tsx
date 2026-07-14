import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Divider, Text, TextInput } from 'react-native-paper';

import { CartItem } from '@/components/domain';
import { AppButton, AppCard, AppHeader, EmptyState } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useCupomService } from '@/hooks/useServices';
import { CarrinhoService } from '@/services/CarrinhoService';
import { mensagemDeErro } from '@/services/errors';
import { useCartStore } from '@/stores/cartStore';
import { useConfirmar, useToast } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';
import { formatarMoeda } from '@/utils/format';

/**
 * Carrinho: revisão, cupom e resumo dos valores.
 *
 * O cupom é REVALIDADO a cada mudança do carrinho, não apenas ao ser digitado.
 * Motivo: um cupom com mínimo de R$ 60 aplicado num carrinho de R$ 65 deixa de
 * valer se o cliente remover um item e cair para R$ 40. Como só persistimos o
 * CÓDIGO (nunca o valor do desconto), o recálculo é sempre contra o banco.
 */
export default function CarrinhoScreen() {
  const router = useRouter();
  const cupomService = useCupomService();
  const mostrarToast = useToast();
  const confirmar = useConfirmar();

  const itens = useCartStore((estado) => estado.itens);
  const cupomCodigo = useCartStore((estado) => estado.cupomCodigo);
  const alterarQuantidade = useCartStore((estado) => estado.alterarQuantidade);
  const remover = useCartStore((estado) => estado.remover);
  const limpar = useCartStore((estado) => estado.limpar);
  const aplicarCupom = useCartStore((estado) => estado.aplicarCupom);

  const [codigoDigitado, setCodigoDigitado] = useState('');

  const subtotal = CarrinhoService.calcularSubtotal(itens);

  // Fonte única da verdade do cupom: valida o código persistido contra o
  // subtotal ATUAL. Se deixou de valer, o código é descartado e o usuário avisado.
  const validarCupom = useCallback(async () => {
    if (!cupomCodigo) return null;

    try {
      return await cupomService.validar(cupomCodigo, subtotal);
    } catch (e: unknown) {
      aplicarCupom(null);
      mostrarToast(mensagemDeErro(e), 'erro');
      return null;
    }
  }, [cupomCodigo, subtotal, cupomService, aplicarCupom, mostrarToast]);

  const { dados: cupom } = useAsync(validarCupom);

  const resumo = CarrinhoService.calcularResumo(itens, cupom);

  function handleAplicarCupom() {
    const codigo = codigoDigitado.trim();
    if (!codigo) return;

    // Basta registrar o código: o `validarCupom` acima roda automaticamente e
    // exibe o erro (expirado, valor mínimo...) se ele não valer.
    aplicarCupom(codigo);
    setCodigoDigitado('');
  }

  async function handleRemover(id: string, nome: string) {
    const confirmado = await confirmar({
      titulo: 'Remover item?',
      mensagem: `"${nome}" será removido do carrinho.`,
      textoConfirmar: 'Remover',
      destrutivo: true,
    });

    if (confirmado) {
      remover(id);
      mostrarToast('Item removido', 'info');
    }
  }

  async function handleLimpar() {
    const confirmado = await confirmar({
      titulo: 'Esvaziar carrinho?',
      mensagem: 'Todos os itens serão removidos.',
      textoConfirmar: 'Esvaziar',
      destrutivo: true,
    });

    if (confirmado) limpar();
  }

  if (itens.length === 0) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Carrinho" voltar />
        <EmptyState
          icone="cart-outline"
          titulo="Seu carrinho está vazio"
          descricao="Adicione produtos do cardápio para fazer seu pedido."
          acao={{ rotulo: 'Ver cardápio', onPress: () => router.back() }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader
        titulo="Carrinho"
        subtitulo={`${itens.length} ${itens.length === 1 ? 'item' : 'itens'}`}
        voltar
        acoes={[
          {
            icone: 'delete-sweep-outline',
            onPress: handleLimpar,
            rotuloAcessibilidade: 'Esvaziar carrinho',
          },
        ]}
      />

      <FlatList
        data={itens}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <CartItem
            item={item}
            onAlterarQuantidade={(quantidade) => alterarQuantidade(item.id, quantidade)}
            onRemover={() => handleRemover(item.id, item.nome)}
          />
        )}
        ListFooterComponent={
          <AppCard style={styles.cupomCard}>
            <Text variant="titleSmall" style={styles.cupomTitulo}>
              Cupom de desconto
            </Text>

            {cupom ? (
              <View style={styles.cupomAplicado}>
                <View style={styles.cupomInfo}>
                  <Text variant="titleSmall" style={styles.cupomCodigo}>
                    {cupom.codigo}
                  </Text>
                  <Text variant="bodySmall" style={styles.cupomDetalhe}>
                    {cupom.tipoDesconto === 'percentual'
                      ? `${cupom.desconto}% de desconto`
                      : `${formatarMoeda(cupom.desconto)} de desconto`}
                  </Text>
                </View>

                <AppButton variante="texto" onPress={() => aplicarCupom(null)}>
                  Remover
                </AppButton>
              </View>
            ) : (
              <View style={styles.cupomForm}>
                <TextInput
                  mode="outlined"
                  placeholder="Digite o código"
                  value={codigoDigitado}
                  onChangeText={setCodigoDigitado}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  style={styles.cupomInput}
                  dense
                />
                <AppButton
                  variante="secundario"
                  onPress={handleAplicarCupom}
                  disabled={!codigoDigitado.trim()}
                >
                  Aplicar
                </AppButton>
              </View>
            )}
          </AppCard>
        }
      />

      <View style={styles.rodape}>
        <LinhaResumo rotulo="Subtotal" valor={formatarMoeda(resumo.subtotal)} />

        <LinhaResumo
          rotulo="Taxa de entrega"
          valor={resumo.freteGratis ? 'Grátis' : formatarMoeda(resumo.taxaEntrega)}
          destaque={resumo.freteGratis}
        />

        {resumo.desconto > 0 && (
          <LinhaResumo rotulo="Desconto" valor={`- ${formatarMoeda(resumo.desconto)}`} destaque />
        )}

        <Divider style={styles.divisor} />

        <View style={styles.linha}>
          <Text variant="titleMedium" style={styles.totalRotulo}>
            Total
          </Text>
          <Text variant="headlineSmall" style={styles.totalValor}>
            {formatarMoeda(resumo.total)}
          </Text>
        </View>

        <AppButton
          variante="primario"
          bloco
          icon="arrow-right"
          style={styles.botaoFinalizar}
          onPress={() => mostrarToast('O checkout chega na Fase 6B.', 'info')}
        >
          Finalizar pedido
        </AppButton>
      </View>
    </View>
  );
}

function LinhaResumo({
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
      <Text variant="bodyMedium" style={styles.resumoRotulo}>
        {rotulo}
      </Text>
      <Text variant="bodyMedium" style={destaque ? styles.resumoDestaque : styles.resumoValor}>
        {valor}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  lista: { padding: spacing.md },
  cupomCard: { marginTop: spacing.sm },
  cupomTitulo: { fontWeight: '700', marginBottom: spacing.sm },
  cupomForm: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cupomInput: { flex: 1, backgroundColor: neutral.surface },
  cupomAplicado: { flexDirection: 'row', alignItems: 'center' },
  cupomInfo: { flex: 1 },
  cupomCodigo: { fontWeight: '700', color: brand.success },
  cupomDetalhe: { color: neutral.onSurfaceVariant },
  rodape: {
    padding: spacing.md,
    backgroundColor: neutral.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: neutral.outline,
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  resumoRotulo: { color: neutral.onSurfaceVariant },
  resumoValor: { color: neutral.onSurface },
  resumoDestaque: { color: brand.success, fontWeight: '700' },
  divisor: { marginVertical: spacing.sm },
  totalRotulo: { fontWeight: '700' },
  totalValor: { fontWeight: '700', color: brand.primary },
  botaoFinalizar: { marginTop: spacing.md },
});
