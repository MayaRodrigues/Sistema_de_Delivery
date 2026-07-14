import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { HelperText, Switch, Text, TextInput } from 'react-native-paper';

import { AppButton, AppCard, AppHeader, EmptyState, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useProdutoService } from '@/hooks/useServices';
import { usePromocaoService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useToast } from '@/stores/uiStore';
import { neutral, spacing } from '@/theme';
import { promocaoSchema, type PromocaoFormData } from '@/validations/promocao';

/**
 * Edição de promoção existente.
 */
export default function EditarPromocaoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const promocaoService = usePromocaoService();
  const produtoService = useProdutoService();
  const mostrarToast = useToast();

  const [formData, setFormData] = useState<PromocaoFormData>({
    titulo: '',
    descricao: null,
    desconto: 0,
    produtoId: null,
    ativo: true,
    validade: null,
  });
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});

  const carregarPromocao = useCallback(
    () => promocaoService.buscarPorId(Number(id)),
    [promocaoService, id],
  );

  const { dados: promocao, carregando, erro } = useAsync(carregarPromocao);
  const { dados: produtos } = useAsync(() => produtoService.listar({ incluirInativos: true }));

  // Preencher formulário quando a promoção for carregada
  if (promocao && formData.titulo === '') {
    setFormData({
      titulo: promocao.titulo,
      descricao: promocao.descricao ?? '',
      desconto: promocao.desconto,
      produtoId: promocao.produtoId,
      ativo: promocao.ativo,
      validade: promocao.validade ?? '',
    });
  }

  async function handleSalvar() {
    // Validação
    const resultado = promocaoSchema.safeParse(formData);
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
      await promocaoService.atualizar({ id: Number(id), ...resultado.data });
      mostrarToast('Promoção atualizada com sucesso!', 'sucesso');
      router.back();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Editar promoção" voltar />
        <Loading telaCheia />
      </View>
    );
  }

  if (erro || !promocao) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Editar promoção" voltar />
        <EmptyState
          icone="percent"
          titulo="Promoção não encontrada"
          descricao={erro ?? 'Esta promoção não existe.'}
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
      <AppHeader titulo="Editar promoção" subtitulo={`#${id}`} voltar />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <AppCard>
          <TextInput
            mode="outlined"
            label="Título"
            value={formData.titulo}
            onChangeText={(text: string) => setFormData({ ...formData, titulo: text })}
            placeholder="Ex: Semana do Burger"
            error={!!erros.titulo}
          />
          <HelperText type="error" visible={!!erros.titulo}>
            {erros.titulo}
          </HelperText>

          <TextInput
            mode="outlined"
            label="Descrição (opcional)"
            value={formData.descricao ?? ''}
            onChangeText={(text: string) => setFormData({ ...formData, descricao: text })}
            placeholder="Detalhes da promoção..."
            multiline
            numberOfLines={3}
          />

          <TextInput
            mode="outlined"
            label="Desconto (%)"
            value={formData.desconto > 0 ? formData.desconto.toString() : ''}
            onChangeText={(text: string) =>
              setFormData({ ...formData, desconto: parseFloat(text) || 0 })
            }
            placeholder="0-100"
            keyboardType="number-pad"
            error={!!erros.desconto}
          />
          <HelperText type="error" visible={!!erros.desconto}>
            {erros.desconto}
          </HelperText>

          <Text variant="titleSmall" style={styles.rotulo}>
            Produto (opcional)
          </Text>
          <Text variant="bodySmall" style={styles.ajuda}>
            Deixe vazio para promoção institucional (aplica a todos)
          </Text>

          {produtos?.map((produto) => (
            <View key={produto.id} style={styles.produtoItem}>
              <Text variant="bodyMedium">
                {produto.id} - {produto.nome}
              </Text>
            </View>
          ))}

          <TextInput
            mode="outlined"
            label="ID do Produto"
            value={formData.produtoId ? formData.produtoId.toString() : ''}
            onChangeText={(text: string) =>
              setFormData({
                ...formData,
                produtoId: text ? parseInt(text) : null,
              })
            }
            placeholder="Deixe vazio para todos"
            keyboardType="number-pad"
          />

          <TextInput
            mode="outlined"
            label="Validade (opcional)"
            value={formData.validade ?? ''}
            onChangeText={(text: string) => setFormData({ ...formData, validade: text })}
            placeholder="YYYY-MM-DD"
          />

          <View style={styles.switchContainer}>
            <Text variant="bodyMedium">Promoção ativa</Text>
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
    marginBottom: spacing.xs,
  },
  ajuda: {
    color: neutral.onSurfaceVariant,
    marginBottom: spacing.sm,
  },
  produtoItem: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: neutral.outline,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  acao: { marginTop: spacing.md },
});
