import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { FAB, Searchbar, Switch, Text } from 'react-native-paper';

import { AppCard, AppHeader, EmptyState, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useProdutoService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useConfirmar, useToast } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';
import { formatarMoeda } from '@/utils/format';

/**
 * Lista de produtos do administrador.
 *
 * Permite buscar, filtrar por categoria, ativar/desativar e excluir produtos.
 */
export default function ProdutosListScreen() {
  const produtoService = useProdutoService();
  const mostrarToast = useToast();
  const confirmar = useConfirmar();

  const [busca, setBusca] = useState('');
  const [incluirInativos, setIncluirInativos] = useState(false);

  const carregarProdutos = useCallback(
    () =>
      produtoService.listar({
        busca,
        incluirInativos,
      }),
    [produtoService, busca, incluirInativos],
  );

  const { dados: produtos, carregando, erro, recarregar } = useAsync(carregarProdutos);

  async function handleAlternarAtivo(id: number, nome: string, ativo: boolean) {
    const acao = ativo ? 'desativar' : 'ativar';
    const confirmado = await confirmar({
      titulo: `${acao.charAt(0).toUpperCase() + acao.slice(1)} produto?`,
      mensagem: `Deseja ${acao} o produto "${nome}"?`,
      textoConfirmar: acao.charAt(0).toUpperCase() + acao.slice(1),
      destrutivo: ativo,
    });

    if (!confirmado) return;

    try {
      await produtoService.alternarAtivo(id);
      mostrarToast(`Produto ${acao}do com sucesso!`, 'sucesso');
      recarregar();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  async function handleExcluir(id: number, nome: string) {
    const confirmado = await confirmar({
      titulo: 'Excluir produto?',
      mensagem: `Isso não pode ser desfeito. Deseja excluir "${nome}"?`,
      textoConfirmar: 'Excluir',
      destrutivo: true,
    });

    if (!confirmado) return;

    try {
      await produtoService.deletar(id);
      mostrarToast('Produto excluído com sucesso!', 'sucesso');
      recarregar();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  return (
    <View style={styles.container}>
      <AppHeader titulo="Produtos" subtitulo="Gerenciar cardápio" />

      <View style={styles.filtros}>
        <Searchbar
          placeholder="Buscar produtos..."
          value={busca}
          onChangeText={setBusca}
          style={styles.busca}
        />

        <View style={styles.switchContainer}>
          <Text variant="bodyMedium">Mostrar inativos</Text>
          <Switch
            value={incluirInativos}
            onValueChange={setIncluirInativos}
            color={brand.primary}
          />
        </View>
      </View>

      {carregando && !produtos && <Loading telaCheia mensagem="Carregando produtos..." />}

      {erro && (
        <EmptyState
          icone="alert-circle-outline"
          titulo="Erro ao carregar"
          descricao={erro}
          acao={{ rotulo: 'Tentar novamente', onPress: recarregar }}
        />
      )}

      {produtos && (
        <FlatList
          data={produtos}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <ProdutoItem
              produto={item}
              onEditar={() => {}}
              onAlternarAtivo={() => handleAlternarAtivo(item.id, item.nome, item.ativo)}
              onExcluir={() => handleExcluir(item.id, item.nome)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icone="hamburger"
              titulo="Nenhum produto encontrado"
              descricao="Tente ajustar os filtros ou crie um novo produto."
            />
          }
        />
      )}

      <FAB icon="plus" style={styles.fab} onPress={() => {}} label="Novo produto" />
    </View>
  );
}

function ProdutoItem({
  produto,
  onEditar,
  onAlternarAtivo,
  onExcluir,
}: {
  produto: { id: number; nome: string; preco: number; categoriaNome: string; ativo: boolean };
  onEditar: () => void;
  onAlternarAtivo: () => void;
  onExcluir: () => void;
}) {
  return (
    <AppCard style={styles.item}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          <Text variant="titleMedium" style={styles.itemNome}>
            {produto.nome}
          </Text>
          <Text variant="bodySmall" style={styles.itemCategoria}>
            {produto.categoriaNome}
          </Text>
          <Text variant="bodyLarge" style={styles.itemPreco}>
            {formatarMoeda(produto.preco)}
          </Text>
        </View>

        <View style={styles.itemStatus}>
          <MaterialCommunityIcons
            name={produto.ativo ? 'check-circle' : 'circle-outline'}
            size={24}
            color={produto.ativo ? brand.success : neutral.onSurfaceVariant}
          />
        </View>
      </View>

      <View style={styles.itemAcoes}>
        <AcaoBotao icone="pencil" rotulo="Editar" onPress={onEditar} />
        <AcaoBotao
          icone={produto.ativo ? 'eye-off' : 'eye'}
          rotulo={produto.ativo ? 'Desativar' : 'Ativar'}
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
    gap: spacing.sm,
  },
  busca: {
    elevation: 0,
    backgroundColor: neutral.surface,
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
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  itemInfo: { flex: 1 },
  itemNome: { fontWeight: '600' },
  itemCategoria: {
    color: neutral.onSurfaceVariant,
    marginTop: 2,
  },
  itemPreco: {
    fontWeight: '700',
    color: brand.primary,
    marginTop: spacing.xs,
  },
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
