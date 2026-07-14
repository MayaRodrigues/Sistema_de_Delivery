import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { FAB, Switch, Text } from 'react-native-paper';

import { AppCard, AppHeader, EmptyState, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { usePromocaoService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useConfirmar, useToast } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';

/**
 * Lista de promoções do administrador.
 *
 * Permite ativar/desativar e excluir promoções.
 */
export default function PromocoesListScreen() {
  const promocaoService = usePromocaoService();
  const mostrarToast = useToast();
  const confirmar = useConfirmar();

  const [incluirInativas, setIncluirInativas] = useState(false);

  const carregarPromocoes = useCallback(
    () => (incluirInativas ? promocaoService.listarTodas() : promocaoService.listarAtivas()),
    [promocaoService, incluirInativas],
  );

  const { dados: promocoes, carregando, erro, recarregar } = useAsync(carregarPromocoes);

  async function handleAlternarAtivo(id: number, titulo: string, ativo: boolean) {
    const acao = ativo ? 'desativar' : 'ativar';
    const confirmado = await confirmar({
      titulo: `${acao.charAt(0).toUpperCase() + acao.slice(1)} promoção?`,
      mensagem: `Deseja ${acao} a promoção "${titulo}"?`,
      textoConfirmar: acao.charAt(0).toUpperCase() + acao.slice(1),
      destrutivo: ativo,
    });

    if (!confirmado) return;

    try {
      await promocaoService.alternarAtivo(id);
      mostrarToast(`Promoção ${acao}da com sucesso!`, 'sucesso');
      recarregar();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  async function handleExcluir(id: number, titulo: string) {
    const confirmado = await confirmar({
      titulo: 'Excluir promoção?',
      mensagem: `Isso não pode ser desfeito. Deseja excluir "${titulo}"?`,
      textoConfirmar: 'Excluir',
      destrutivo: true,
    });

    if (!confirmado) return;

    try {
      await promocaoService.deletar(id);
      mostrarToast('Promoção excluída com sucesso!', 'sucesso');
      recarregar();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  return (
    <View style={styles.container}>
      <AppHeader titulo="Promoções" subtitulo="Gerenciar descontos" />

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

      {carregando && !promocoes && <Loading telaCheia mensagem="Carregando promoções..." />}

      {erro && (
        <EmptyState
          icone="alert-circle-outline"
          titulo="Erro ao carregar"
          descricao={erro}
          acao={{ rotulo: 'Tentar novamente', onPress: recarregar }}
        />
      )}

      {promocoes && (
        <FlatList
          data={promocoes}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <PromocaoItem
              promocao={item}
              onAlternarAtivo={() => handleAlternarAtivo(item.id, item.titulo, item.ativo)}
              onExcluir={() => handleExcluir(item.id, item.titulo)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icone="percent"
              titulo="Nenhuma promoção encontrada"
              descricao="Crie uma nova promoção para começar."
            />
          }
        />
      )}

      <FAB icon="plus" style={styles.fab} onPress={() => {}} label="Nova promoção" />
    </View>
  );
}

function PromocaoItem({
  promocao,
  onAlternarAtivo,
  onExcluir,
}: {
  promocao: {
    id: number;
    titulo: string;
    descricao: string | null;
    desconto: number;
    produtoId: number | null;
    ativo: boolean;
    validade: string | null;
  };
  onAlternarAtivo: () => void;
  onExcluir: () => void;
}) {
  return (
    <AppCard style={styles.item}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          <MaterialCommunityIcons name="percent" size={32} color={brand.secondary} />
          <View style={styles.itemTexto}>
            <Text variant="titleMedium" style={styles.itemTitulo}>
              {promocao.titulo}
            </Text>
            <Text variant="bodySmall" style={styles.itemDesconto}>
              {promocao.desconto}% de desconto
            </Text>
            {promocao.produtoId && (
              <Text variant="labelSmall" style={styles.itemProduto}>
                Produto #{promocao.produtoId}
              </Text>
            )}
            {promocao.validade && (
              <Text variant="labelSmall" style={styles.itemValidade}>
                Válido até: {new Date(promocao.validade).toLocaleDateString('pt-BR')}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.itemStatus}>
          <MaterialCommunityIcons
            name={promocao.ativo ? 'check-circle' : 'circle-outline'}
            size={24}
            color={promocao.ativo ? brand.success : neutral.onSurfaceVariant}
          />
        </View>
      </View>

      {promocao.descricao && (
        <Text variant="bodySmall" style={styles.itemDescricao}>
          {promocao.descricao}
        </Text>
      )}

      <View style={styles.itemAcoes}>
        <AcaoBotao
          icone={promocao.ativo ? 'eye-off' : 'eye'}
          rotulo={promocao.ativo ? 'Desativar' : 'Ativar'}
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
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  itemInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    flex: 1,
  },
  itemTexto: { flex: 1 },
  itemTitulo: { fontWeight: '600' },
  itemDesconto: {
    color: brand.secondary,
    fontWeight: '700',
    marginTop: 2,
  },
  itemProduto: {
    color: neutral.onSurfaceVariant,
    marginTop: 2,
  },
  itemValidade: {
    color: neutral.onSurfaceVariant,
    marginTop: 2,
  },
  itemDescricao: {
    color: neutral.onSurfaceVariant,
    marginTop: spacing.sm,
    fontStyle: 'italic',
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
