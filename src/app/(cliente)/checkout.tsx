import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Divider, RadioButton, Text, TouchableRipple } from 'react-native-paper';

import { AppButton, AppCard, AppHeader, FormInput, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useCupomService, usePedidoService, usePerfilService } from '@/hooks/useServices';
import { CarrinhoService } from '@/services/CarrinhoService';
import { formatarEndereco } from '@/services/PerfilService';
import { mensagemDeErro } from '@/services/errors';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useToast } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';
import { FormaPagamento, FormaPagamentoLabel } from '@/types';
import { formatarMoeda } from '@/utils/format';
import { checkoutSchema, type CheckoutForm } from '@/validations/pedido';

const OPCOES_PAGAMENTO = Object.values(FormaPagamento);

/**
 * Checkout: endereço, forma de pagamento e confirmação.
 *
 * O resumo aqui é informativo — quem calcula o que será cobrado é o
 * `PedidoService`, que recalcula tudo e revalida o cupom contra o banco no
 * instante da criação. Se o cupom expirou entre o carrinho e este botão, o
 * pedido é RECUSADO em vez de aplicar um desconto que já não vale.
 *
 * Mesmo assim, o cupom é revalidado aqui também: exibir um total diferente do
 * cobrado seria quebrar a confiança do cliente na última tela do fluxo.
 */
export default function CheckoutScreen() {
  const router = useRouter();
  const pedidoService = usePedidoService();
  const perfilService = usePerfilService();
  const cupomService = useCupomService();
  const mostrarToast = useToast();

  const usuario = useAuthStore((estado) => estado.usuario);
  const itens = useCartStore((estado) => estado.itens);
  const cupomCodigo = useCartStore((estado) => estado.cupomCodigo);
  const aplicarCupom = useCartStore((estado) => estado.aplicarCupom);
  const limpar = useCartStore((estado) => estado.limpar);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isSubmitting },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      rua: '',
      numero: '',
      bairro: '',
      cidade: '',
      estado: '',
      cep: '',
      formaPagamento: FormaPagamento.PIX,
    },
  });

  // Pré-preenche com o endereço salvo: ninguém deveria redigitar o endereço a
  // cada pedido.
  const carregarEndereco = useCallback(
    () => (usuario ? perfilService.buscarEndereco(usuario.id) : Promise.resolve(null)),
    [perfilService, usuario],
  );
  const { dados: endereco, carregando } = useAsync(carregarEndereco);

  useEffect(() => {
    if (!endereco) return;

    reset({
      rua: endereco.rua,
      numero: endereco.numero,
      bairro: endereco.bairro,
      cidade: endereco.cidade,
      estado: endereco.estado,
      cep: endereco.cep,
      formaPagamento: FormaPagamento.PIX,
    });
  }, [endereco, reset]);

  const formaPagamento = useWatch({ control, name: 'formaPagamento' });

  const subtotal = CarrinhoService.calcularSubtotal(itens);

  // Mesma estratégia do carrinho: o cupom é revalidado contra o banco, então o
  // total exibido é exatamente o que o serviço vai cobrar.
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

  async function onSubmit(dados: CheckoutForm) {
    if (!usuario) return;

    try {
      // O endereço é salvo antes: fica disponível no próximo pedido e permite ao
      // pedido referenciá-lo por id (além do snapshot em texto).
      const enderecoSalvo = await perfilService.salvarEndereco(usuario.id, dados);

      const pedidoId = await pedidoService.criar({
        clienteId: usuario.id,
        itens,
        formaPagamento: dados.formaPagamento,
        cupomCodigo,
        enderecoId: enderecoSalvo.id,
        enderecoSnapshot: formatarEndereco(dados),
      });

      // O carrinho só é limpo DEPOIS de o pedido existir no banco: se a criação
      // falhar, o cliente não perde o que montou.
      limpar();

      mostrarToast('Pedido realizado com sucesso!', 'sucesso');
      router.replace(`/(cliente)/pedido/${pedidoId}`);
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  if (carregando) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Finalizar pedido" voltar />
        <Loading telaCheia />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AppHeader titulo="Finalizar pedido" voltar />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text variant="titleSmall" style={styles.secao}>
          Endereço de entrega
        </Text>

        <AppCard>
          <FormInput control={control} name="rua" label="Rua" />

          <View style={styles.linha}>
            <View style={styles.flex1}>
              <FormInput control={control} name="numero" label="Número" keyboardType="numeric" />
            </View>
            <View style={styles.flex2}>
              <FormInput control={control} name="bairro" label="Bairro" />
            </View>
          </View>

          <View style={styles.linha}>
            <View style={styles.flex2}>
              <FormInput control={control} name="cidade" label="Cidade" />
            </View>
            <View style={styles.flex1}>
              <FormInput
                control={control}
                name="estado"
                label="UF"
                maxLength={2}
                autoCapitalize="characters"
              />
            </View>
          </View>

          <FormInput
            control={control}
            name="cep"
            label="CEP"
            keyboardType="numeric"
            placeholder="13010-000"
          />
        </AppCard>

        <Text variant="titleSmall" style={styles.secao}>
          Forma de pagamento
        </Text>

        <AppCard semPadding>
          {OPCOES_PAGAMENTO.map((opcao, indice) => (
            <View key={opcao}>
              {/* A linha inteira é tocável — não só o raio de 20px do radio. */}
              <TouchableRipple onPress={() => setValue('formaPagamento', opcao)}>
                <View style={styles.opcaoPagamento}>
                  <RadioButton
                    value={opcao}
                    status={formaPagamento === opcao ? 'checked' : 'unchecked'}
                    onPress={() => setValue('formaPagamento', opcao)}
                  />
                  <Text variant="bodyLarge">{FormaPagamentoLabel[opcao]}</Text>
                </View>
              </TouchableRipple>

              {indice < OPCOES_PAGAMENTO.length - 1 && <Divider />}
            </View>
          ))}
        </AppCard>

        <Text variant="titleSmall" style={styles.secao}>
          Resumo
        </Text>

        <AppCard>
          <LinhaResumo
            rotulo={`Itens (${itens.length})`}
            valor={formatarMoeda(resumo.subtotal)}
          />
          <LinhaResumo
            rotulo="Taxa de entrega"
            valor={resumo.freteGratis ? 'Grátis' : formatarMoeda(resumo.taxaEntrega)}
          />

          {cupom && (
            <LinhaResumo
              rotulo={`Cupom ${cupom.codigo}`}
              valor={`- ${formatarMoeda(resumo.desconto)}`}
              destaque
            />
          )}

          <Divider style={styles.divisor} />

          <View style={styles.totalLinha}>
            <Text variant="titleMedium" style={styles.totalRotulo}>
              Total
            </Text>
            <Text variant="headlineSmall" style={styles.totalValor}>
              {formatarMoeda(resumo.total)}
            </Text>
          </View>
        </AppCard>
      </ScrollView>

      <View style={styles.rodape}>
        <AppButton
          variante="primario"
          bloco
          icon="check"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          disabled={isSubmitting || itens.length === 0}
        >
          {`Confirmar • ${formatarMoeda(resumo.total)}`}
        </AppButton>
      </View>
    </KeyboardAvoidingView>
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
    <View style={styles.totalLinha}>
      <Text variant="bodyMedium" style={styles.resumoRotulo}>
        {rotulo}
      </Text>
      <Text variant="bodyMedium" style={destaque ? styles.resumoDestaque : undefined}>
        {valor}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  secao: {
    fontWeight: '700',
    color: neutral.onSurface,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  linha: { flexDirection: 'row', gap: spacing.sm },
  flex1: { flex: 1 },
  flex2: { flex: 2 },
  opcaoPagamento: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingRight: spacing.md,
  },
  totalLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  resumoRotulo: { color: neutral.onSurfaceVariant },
  resumoDestaque: { color: brand.success, fontWeight: '700' },
  divisor: { marginVertical: spacing.sm },
  totalRotulo: { fontWeight: '700' },
  totalValor: { fontWeight: '700', color: brand.primary },
  rodape: {
    padding: spacing.md,
    backgroundColor: neutral.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: neutral.outline,
  },
});
