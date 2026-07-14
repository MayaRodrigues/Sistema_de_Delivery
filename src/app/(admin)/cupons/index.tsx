import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { FAB, Text } from 'react-native-paper';

import { AppCard, AppHeader, EmptyState, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useCupomAdminService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useConfirmar, useToast } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';
import { formatarMoeda } from '@/utils/format';

/**
 * Lista de cupons do administrador.
 *
 * Permite ativar/desativar e excluir cupons.
 */
export default function CuponsListScreen() {
  const cupomService = useCupomAdminService();
  const mostrarToast = useToast();
  const confirmar = useConfirmar();

  const carregarCupons = useCallback(() => cupomService.listar(), [cupomService]);

  const { dados: cupons, carregando, erro, recarregar } = useAsync(carregarCupons);

  async function handleAlternarAtivo(id: number, codigo: string, ativo: boolean) {
    const acao = ativo ? 'desativar' : 'ativar';
    const confirmado = await confirmar({
      titulo: `${acao.charAt(0).toUpperCase() + acao.slice(1)} cupom?`,
      mensagem: `Deseja ${acao} o cupom "${codigo}"?`,
      textoConfirmar: acao.charAt(0).toUpperCase() + acao.slice(1),
      destrutivo: ativo,
    });

    if (!confirmado) return;

    try {
      await cupomService.alternarAtivo(id);
      mostrarToast(`Cupom ${acao}do com sucesso!`, 'sucesso');
      recarregar();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  async function handleExcluir(id: number, codigo: string) {
    const confirmado = await confirmar({
      titulo: 'Excluir cupom?',
      mensagem: `Isso não pode ser desfeito. Deseja excluir "${codigo}"?`,
      textoConfirmar: 'Excluir',
      destrutivo: true,
    });

    if (!confirmado) return;

    try {
      await cupomService.deletar(id);
      mostrarToast('Cupom excluído com sucesso!', 'sucesso');
      recarregar();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  return (
    <View style={styles.container}>
      <AppHeader titulo="Cupons" subtitulo="Gerenciar descontos" />

      {carregando && !cupons && <Loading telaCheia mensagem="Carregando cupons..." />}

      {erro && (
        <EmptyState
          icone="alert-circle-outline"
          titulo="Erro ao carregar"
          descricao={erro}
          acao={{ rotulo: 'Tentar novamente', onPress: recarregar }}
        />
      )}

      {cupons && (
        <FlatList
          data={cupons}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <CupomItem
              cupom={item}
              onAlternarAtivo={() => handleAlternarAtivo(item.id, item.codigo, item.ativo)}
              onExcluir={() => handleExcluir(item.id, item.codigo)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icone="ticket-percent"
              titulo="Nenhum cupom encontrado"
              descricao="Crie um novo cupom para começar."
            />
          }
        />
      )}

      <FAB icon="plus" style={styles.fab} onPress={() => {}} label="Novo cupom" />
    </View>
  );
}

function CupomItem({
  cupom,
  onAlternarAtivo,
  onExcluir,
}: {
  cupom: {
    id: number;
    codigo: string;
    tipoDesconto: string;
    desconto: number;
    valorMinimo: number;
    validade: string | null;
    ativo: boolean;
  };
  onAlternarAtivo: () => void;
  onExcluir: () => void;
}) {
  return (
    <AppCard style={styles.item}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          <MaterialCommunityIcons name="ticket-percent" size={32} color={brand.secondary} />
          <View style={styles.itemTexto}>
            <Text variant="titleMedium" style={styles.itemCodigo}>
              {cupom.codigo}
            </Text>
            <Text variant="bodySmall" style={styles.itemDesconto}>
              {cupom.tipoDesconto === 'PERCENTUAL'
                ? `${cupom.desconto}% de desconto`
                : formatarMoeda(cupom.desconto)}
            </Text>
            <Text variant="labelSmall" style={styles.itemMinimo}>
              Mínimo: {formatarMoeda(cupom.valorMinimo)}
            </Text>
            {cupom.validade && (
              <Text variant="labelSmall" style={styles.itemValidade}>
                Válido até: {new Date(cupom.validade).toLocaleDateString('pt-BR')}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.itemStatus}>
          <MaterialCommunityIcons
            name={cupom.ativo ? 'check-circle' : 'circle-outline'}
            size={24}
            color={cupom.ativo ? brand.success : neutral.onSurfaceVariant}
          />
        </View>
      </View>

      <View style={styles.itemAcoes}>
        <AcaoBotao
          icone={cupom.ativo ? 'eye-off' : 'eye'}
          rotulo={cupom.ativo ? 'Desativar' : 'Ativar'}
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
  itemCodigo: { fontWeight: '600' },
  itemDesconto: {
    color: brand.secondary,
    fontWeight: '700',
    marginTop: 2,
  },
  itemMinimo: {
    color: neutral.onSurfaceVariant,
    marginTop: 2,
  },
  itemValidade: {
    color: neutral.onSurfaceVariant,
    marginTop: 2,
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
