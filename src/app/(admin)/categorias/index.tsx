import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { FAB, Switch, Text } from 'react-native-paper';

import { AppCard, AppHeader, EmptyState, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useCategoriaService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useConfirmar, useToast } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';

/**
 * Lista de categorias do administrador.
 *
 * Permite ativar/desativar e excluir categorias.
 */
export default function CategoriasListScreen() {
  const categoriaService = useCategoriaService();
  const mostrarToast = useToast();
  const confirmar = useConfirmar();

  const [incluirInativas, setIncluirInativas] = useState(false);

  const carregarCategorias = useCallback(
    () => (incluirInativas ? categoriaService.listarTodas() : categoriaService.listarAtivas()),
    [categoriaService, incluirInativas],
  );

  const { dados: categorias, carregando, erro, recarregar } = useAsync(carregarCategorias);

  async function handleAlternarAtivo(id: number, nome: string, ativo: boolean) {
    const acao = ativo ? 'desativar' : 'ativar';
    const confirmado = await confirmar({
      titulo: `${acao.charAt(0).toUpperCase() + acao.slice(1)} categoria?`,
      mensagem: `Deseja ${acao} a categoria "${nome}"?`,
      textoConfirmar: acao.charAt(0).toUpperCase() + acao.slice(1),
      destrutivo: ativo,
    });

    if (!confirmado) return;

    try {
      await categoriaService.alternarAtivo(id);
      mostrarToast(`Categoria ${acao}da com sucesso!`, 'sucesso');
      recarregar();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  async function handleExcluir(id: number, nome: string) {
    const confirmado = await confirmar({
      titulo: 'Excluir categoria?',
      mensagem: `Isso não pode ser desfeito. Deseja excluir "${nome}"?`,
      textoConfirmar: 'Excluir',
      destrutivo: true,
    });

    if (!confirmado) return;

    try {
      await categoriaService.deletar(id);
      mostrarToast('Categoria excluída com sucesso!', 'sucesso');
      recarregar();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  return (
    <View style={styles.container}>
      <AppHeader titulo="Categorias" subtitulo="Organizar cardápio" />

      <View style={styles.filtros}>
        <View style={styles.switchContainer}>
          <Text variant="bodyMedium">Mostrar inativas</Text>
          <Switch
            value={incluirInativas}
            onValueChange={setIncluirInativas}
            color={brand.primary}
          />
        </View>
      </View>

      {carregando && !categorias && <Loading telaCheia mensagem="Carregando categorias..." />}

      {erro && (
        <EmptyState
          icone="alert-circle-outline"
          titulo="Erro ao carregar"
          descricao={erro}
          acao={{ rotulo: 'Tentar novamente', onPress: recarregar }}
        />
      )}

      {categorias && (
        <FlatList
          data={categorias}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <CategoriaItem
              categoria={item}
              onAlternarAtivo={() => handleAlternarAtivo(item.id, item.nome, item.ativo)}
              onExcluir={() => handleExcluir(item.id, item.nome)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icone="tag"
              titulo="Nenhuma categoria encontrada"
              descricao="Crie uma nova categoria para começar."
            />
          }
        />
      )}

      <FAB icon="plus" style={styles.fab} onPress={() => {}} label="Nova categoria" />
    </View>
  );
}

function CategoriaItem({
  categoria,
  onAlternarAtivo,
  onExcluir,
}: {
  categoria: { id: number; nome: string; icone: string | null; ativo: boolean };
  onAlternarAtivo: () => void;
  onExcluir: () => void;
}) {
  return (
    <AppCard style={styles.item}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          {categoria.icone && (
            <MaterialCommunityIcons name={categoria.icone as any} size={32} color={brand.primary} />
          )}
          <Text variant="titleMedium" style={styles.itemNome}>
            {categoria.nome}
          </Text>
        </View>

        <View style={styles.itemStatus}>
          <MaterialCommunityIcons
            name={categoria.ativo ? 'check-circle' : 'circle-outline'}
            size={24}
            color={categoria.ativo ? brand.success : neutral.onSurfaceVariant}
          />
        </View>
      </View>

      <View style={styles.itemAcoes}>
        <AcaoBotao
          icone={categoria.ativo ? 'eye-off' : 'eye'}
          rotulo={categoria.ativo ? 'Desativar' : 'Ativar'}
          onPress={onAlternarAtivo}
        />
        <AcaoBotao icone="delete" rotulo="Excluir" onPress={onExcluir} destrutivo />
      </View>
    </AppCard>
  );
}

function AcaoBotao({
  icone,
  rotulo,
  onPress,
  destrutivo = false,
}: {
  icone: keyof typeof MaterialCommunityIcons.glyphMap;
  rotulo: string;
  onPress: () => void;
  destrutivo?: boolean;
}) {
  return (
    <View style={styles.acaoBotao}>
      <MaterialCommunityIcons
        name={icone}
        size={20}
        color={destrutivo ? brand.error : brand.primary}
        onPress={onPress}
      />
      <Text variant="labelSmall" style={[styles.acaoRotulo, destrutivo && styles.acaoDestrutiva]}>
        {rotulo}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  filtros: {
    padding: spacing.md,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
  },
  lista: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  item: {
    padding: spacing.md,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  itemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  itemNome: { fontWeight: '600' },
  itemStatus: {
    padding: spacing.xs,
  },
  itemAcoes: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: neutral.outline,
  },
  acaoBotao: {
    alignItems: 'center',
    gap: 4,
  },
  acaoRotulo: {
    color: neutral.onSurfaceVariant,
    fontSize: 10,
  },
  acaoDestrutiva: {
    color: brand.error,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
  },
});
