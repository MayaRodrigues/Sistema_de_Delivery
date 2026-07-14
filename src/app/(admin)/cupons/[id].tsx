import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { HelperText, Switch, Text, TextInput } from 'react-native-paper';

import { AppButton, AppCard, AppHeader, EmptyState, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useCupomAdminService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useToast } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';
import { cupomSchema, type CupomFormData } from '@/validations/cupom';
import { TipoDesconto } from '@/types/enums';

/**
 * Edição de cupom existente.
 */
export default function EditarCupomScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const cupomService = useCupomAdminService();
  const mostrarToast = useToast();

  const [formData, setFormData] = useState<CupomFormData>({
    codigo: '',
    tipoDesconto: TipoDesconto.PERCENTUAL,
    desconto: 0,
    valorMinimo: 0,
    validade: null,
    ativo: true,
  });
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});

  const carregarCupom = useCallback(
    () => cupomService.buscarPorId(Number(id)),
    [cupomService, id],
  );

  const { dados: cupom, carregando, erro } = useAsync(carregarCupom);

  // Preencher formulário quando o cupom for carregado
  if (cupom && formData.codigo === '') {
    setFormData({
      codigo: cupom.codigo,
      tipoDesconto: cupom.tipoDesconto,
      desconto: cupom.desconto,
      valorMinimo: cupom.valorMinimo,
      validade: cupom.validade,
      ativo: cupom.ativo,
    });
  }

  async function handleSalvar() {
    // Validação
    const resultado = cupomSchema.safeParse(formData);
    if (!resultado.success) {
      const novosErros: Record<string, string> = {};
      resultado.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          novosErros[issue.path[0] as string] = issue.message;
        }
      });
      setErros(novosErros);
      mostrarToast('Verifique os campos preenchidos', 'erro');
      return;
    }

    setSalvando(true);

    try {
      await cupomService.atualizar({ id: Number(id), ...resultado.data });
      mostrarToast('Cupom atualizado com sucesso!', 'sucesso');
      router.back();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Editar cupom" voltar />
        <Loading telaCheia />
      </View>
    );
  }

  if (erro || !cupom) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Editar cupom" voltar />
        <EmptyState
          icone="ticket-percent"
          titulo="Cupom não encontrado"
          descricao={erro ?? 'Este cupom não existe.'}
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
      <AppHeader titulo="Editar cupom" subtitulo={`#${id}`} voltar />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <AppCard>
          <TextInput
            mode="outlined"
            label="Código"
            value={formData.codigo}
            onChangeText={(text: string) => setFormData({ ...formData, codigo: text })}
            placeholder="Ex: PROMO10"
            autoCapitalize="characters"
            error={!!erros.codigo}
          />
          <HelperText type="error" visible={!!erros.codigo}>
            {erros.codigo}
          </HelperText>

          <Text variant="titleSmall" style={styles.rotulo}>
            Tipo de desconto
          </Text>

          <View style={styles.tipoContainer}>
            <Text
              variant="bodyMedium"
              style={[
                styles.tipoOpcao,
                formData.tipoDesconto === TipoDesconto.PERCENTUAL && styles.tipoOpcaoAtivo,
              ]}
              onPress={() => setFormData({ ...formData, tipoDesconto: TipoDesconto.PERCENTUAL })}
            >
              Percentual (%)
            </Text>
            <Text
              variant="bodyMedium"
              style={[
                styles.tipoOpcao,
                formData.tipoDesconto === TipoDesconto.FIXO && styles.tipoOpcaoAtivo,
              ]}
              onPress={() => setFormData({ ...formData, tipoDesconto: TipoDesconto.FIXO })}
            >
              Valor fixo (R$)
            </Text>
          </View>

          <TextInput
            mode="outlined"
            label="Desconto"
            value={formData.desconto > 0 ? formData.desconto.toString() : ''}
            onChangeText={(text: string) =>
              setFormData({ ...formData, desconto: parseFloat(text) || 0 })
            }
            placeholder={
              formData.tipoDesconto === TipoDesconto.PERCENTUAL ? '0-100' : '0.00'
            }
            keyboardType="decimal-pad"
            error={!!erros.desconto}
          />
          <HelperText type="error" visible={!!erros.desconto}>
            {erros.desconto}
          </HelperText>

          <TextInput
            mode="outlined"
            label="Valor mínimo do pedido"
            value={formData.valorMinimo > 0 ? formData.valorMinimo.toString() : ''}
            onChangeText={(text: string) =>
              setFormData({ ...formData, valorMinimo: parseFloat(text) || 0 })
            }
            placeholder="0.00"
            keyboardType="decimal-pad"
            error={!!erros.valorMinimo}
          />
          <HelperText type="error" visible={!!erros.valorMinimo}>
            {erros.valorMinimo}
          </HelperText>

          <TextInput
            mode="outlined"
            label="Validade (opcional)"
            value={formData.validade ?? ''}
            onChangeText={(text: string) => setFormData({ ...formData, validade: text })}
            placeholder="YYYY-MM-DD"
          />

          <View style={styles.switchContainer}>
            <Text variant="bodyMedium">Cupom ativo</Text>
            <Switch
              value={formData.ativo}
              onValueChange={(value: boolean) => setFormData({ ...formData, ativo: value })}
            />
          </View>
        </AppCard>

        <AppButton
          variante="primario"
          bloco
          icon="check"
          style={styles.acao}
          onPress={handleSalvar}
          loading={salvando}
        >
          Salvar alterações
        </AppButton>

        <AppButton
          variante="secundario"
          bloco
          style={styles.acao}
          onPress={() => router.back()}
          disabled={salvando}
        >
          Cancelar
        </AppButton>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  rotulo: {
    fontWeight: '600',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  tipoContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tipoOpcao: {
    flex: 1,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: neutral.outline,
    borderRadius: 4,
    textAlign: 'center',
  },
  tipoOpcaoAtivo: {
    borderColor: brand.primary,
    backgroundColor: `${brand.primary}20`,
    color: brand.primary,
    fontWeight: '600',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  acao: { marginTop: spacing.md },
});
