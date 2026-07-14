import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { HelperText, Switch, Text, TextInput } from 'react-native-paper';

import { AppButton, AppCard, AppHeader } from '@/components/ui';
import { useCategoriaService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useToast } from '@/stores/uiStore';
import { neutral, spacing } from '@/theme';
import { categoriaSchema, type CategoriaFormData } from '@/validations/categoria';

/**
 * Criação de nova categoria.
 */
export default function NovaCategoriaScreen() {
  const router = useRouter();
  const categoriaService = useCategoriaService();
  const mostrarToast = useToast();

  const [formData, setFormData] = useState<CategoriaFormData>({
    nome: '',
    icone: '',
    ativo: true,
  });
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});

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
      await categoriaService.criar(resultado.data);
      mostrarToast('Categoria criada com sucesso!', 'sucesso');
      router.back();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AppHeader titulo="Nova categoria" subtitulo="Adicionar ao cardápio" voltar />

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
          Salvar categoria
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
