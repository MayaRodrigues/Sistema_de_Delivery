import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { HelperText, Switch, Text, TextInput } from 'react-native-paper';

import { AppButton, AppCard, AppHeader, EmptyState, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useCardapioService } from '@/hooks/useServices';
import { useProdutoService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useToast } from '@/stores/uiStore';
import { neutral, spacing } from '@/theme';
import { produtoSchema, type ProdutoFormData } from '@/validations/produto';

/**
 * Edição de produto existente.
 */
export default function EditarProdutoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const produtoService = useProdutoService();
  const cardapioService = useCardapioService();
  const mostrarToast = useToast();

  const [formData, setFormData] = useState<ProdutoFormData>({
    nome: '',
    descricao: '',
    preco: 0,
    categoriaId: 0,
    imagem: '',
    ativo: true,
  });
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});

  const carregarProduto = useCallback(
    () => produtoService.buscarPorId(Number(id)),
    [produtoService, id],
  );

  const { dados: produto, carregando, erro } = useAsync(carregarProduto);

  const { dados: categorias } = useAsync(() => cardapioService.listarCategorias());

  // Preencher formulário quando o produto for carregado
  if (produto && formData.nome === '') {
    setFormData({
      nome: produto.nome,
      descricao: produto.descricao ?? '',
      preco: produto.preco,
      categoriaId: produto.categoriaId,
      imagem: produto.imagem ?? '',
      ativo: produto.ativo,
    });
  }

  async function handleSalvar() {
    // Validação
    const resultado = produtoSchema.safeParse(formData);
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
      await produtoService.atualizar({ id: Number(id), ...resultado.data });
      mostrarToast('Produto atualizado com sucesso!', 'sucesso');
      router.back();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Editar produto" voltar />
        <Loading telaCheia />
      </View>
    );
  }

  if (erro || !produto) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Editar produto" voltar />
        <EmptyState
          icone="hamburger"
          titulo="Produto não encontrado"
          descricao={erro ?? 'Este produto não existe.'}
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
      <AppHeader titulo="Editar produto" subtitulo={`#${id}`} voltar />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <AppCard>
          <TextInput
            mode="outlined"
            label="Nome do produto"
            value={formData.nome}
            onChangeText={(text: string) => setFormData({ ...formData, nome: text })}
            placeholder="Ex: X-Burger Especial"
            error={!!erros.nome}
          />
          <HelperText type="error" visible={!!erros.nome}>
            {erros.nome}
          </HelperText>

          <TextInput
            mode="outlined"
            label="Descrição"
            value={formData.descricao}
            onChangeText={(text: string) => setFormData({ ...formData, descricao: text })}
            placeholder="Descreva o produto..."
            multiline
            numberOfLines={4}
            error={!!erros.descricao}
          />
          <HelperText type="error" visible={!!erros.descricao}>
            {erros.descricao}
          </HelperText>

          <TextInput
            mode="outlined"
            label="Preço (R$)"
            value={formData.preco > 0 ? formData.preco.toString() : ''}
            onChangeText={(text: string) =>
              setFormData({ ...formData, preco: parseFloat(text) || 0 })
            }
            placeholder="0.00"
            keyboardType="decimal-pad"
            error={!!erros.preco}
          />
          <HelperText type="error" visible={!!erros.preco}>
            {erros.preco}
          </HelperText>

          <Text variant="titleSmall" style={styles.rotulo}>
            Categoria
          </Text>

          {categorias?.map((categoria) => (
            <View key={categoria.id} style={styles.categoriaItem}>
              <Text variant="bodyMedium">
                {categoria.id} - {categoria.nome}
              </Text>
            </View>
          ))}

          <TextInput
            mode="outlined"
            label="ID da Categoria"
            value={formData.categoriaId > 0 ? formData.categoriaId.toString() : ''}
            onChangeText={(text: string) =>
              setFormData({ ...formData, categoriaId: parseInt(text) || 0 })
            }
            placeholder="Selecione uma categoria"
            keyboardType="number-pad"
            error={!!erros.categoriaId}
          />
          <HelperText type="error" visible={!!erros.categoriaId}>
            {erros.categoriaId}
          </HelperText>

          <TextInput
            mode="outlined"
            label="URL da imagem (opcional)"
            value={formData.imagem}
            onChangeText={(text: string) => setFormData({ ...formData, imagem: text })}
            placeholder="https://..."
          />

          <View style={styles.switchContainer}>
            <Text variant="bodyMedium">Produto ativo</Text>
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
  categoriaItem: {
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
