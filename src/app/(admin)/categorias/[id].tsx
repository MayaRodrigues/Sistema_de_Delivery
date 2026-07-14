import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { HelperText, Switch, Text, TextInput } from 'react-native-paper';

import { AppButton, AppCard, AppHeader, EmptyState, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useCategoriaService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useToast } from '@/stores/uiStore';
import { neutral, spacing } from '@/theme';
import { categoriaSchema, type CategoriaFormData } from '@/validations/categoria';

/**
 * Edição de categoria existente.
 */
export default function EditarCategoriaScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const categoriaService = useCategoriaService();
  const mostrarToast = useToast();

  const [formData, setFormData] = useState<CategoriaFormData>({
    nome: '',
    icone: '',
    ativo: true,
  });
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});

  const carregarCategoria = useCallback(
    () => categoriaService.buscarPorId(Number(id)),
    [categoriaService, id],
  );

  const { dados: categoria, carregando, erro } = useAsync(carregarCategoria);

  // Preencher formulário quando a categoria for carregada
  if (categoria && formData.nome === '') {
    setFormData({
      nome: categoria.nome,
      icone: categoria.icone ?? '',
      ativo: categoria.ativo,
    });
  }

  async function handleSalvar() {
    // Validação
    const resultado = categoriaSchema.safeParse(formData);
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
      await categoriaService.atualizar({ id: Number(id), ...resultado.data });
      mostrarToast('Categoria atualizada com sucesso!', 'sucesso');
      router.back();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Editar categoria" voltar />
        <Loading telaCheia />
      </View>
    );
  }

  if (erro || !categoria) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Editar categoria" voltar />
        <EmptyState
          icone="tag"
          titulo="Categoria não encontrada"
          descricao={erro ?? 'Esta categoria não existe.'}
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
      <AppHeader titulo="Editar categoria" subtitulo={`#${id}`} voltar />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <AppCard>
          <TextInput
            mode="outlined"
            label="Nome da categoria"
            value={formData.nome}
            onChangeText={(text: string) => setFormData({ ...formData, nome: text })}
            placeholder="Ex: Lanches"
            error={!!erros.nome}
          />
          <HelperText type="error" visible={!!erros.nome}>
            {erros.nome}
          </HelperText>

          <TextInput
            mode="outlined"
            label="Ícone (opcional)"
            value={formData.icone}
            onChangeText={(text: string) => setFormData({ ...formData, icone: text })}
            placeholder="Nome do ícone Material Icons"
          />

          <View style={styles.switchContainer}>
            <Text variant="bodyMedium">Categoria ativa</Text>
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
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  acao: { marginTop: spacing.md },
});
