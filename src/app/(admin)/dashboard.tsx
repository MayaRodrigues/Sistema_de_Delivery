import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Divider, Text } from 'react-native-paper';

import { AppCard, AppHeader, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useAdminService } from '@/hooks/useServices';
import { formatarMetricas } from '@/services/AdminService';
import { brand, neutral, spacing } from '@/theme';

/**
 * Dashboard administrativo.
 *
 * Exibe métricas do dia (pedidos, faturamento, produtos mais vendidos) e
 * navegação para os CRUDs do sistema.
 */
export default function DashboardScreen() {
  const adminService = useAdminService();

  const carregarMetricas = useCallback(() => adminService.buscarMetricas(), [adminService]);

  const { dados: metricas, carregando, recarregar } = useAsync(carregarMetricas);

  useFocusEffect(
    useCallback(() => {
      recarregar();
    }, [recarregar]),
  );

  if (carregando && !metricas) {
    return (
      <View style={styles.container}>
        <AppHeader
          titulo="Dashboard"
          acoes={[{ icone: 'refresh', onPress: recarregar, rotuloAcessibilidade: 'Atualizar' }]}
        />
        <Loading telaCheia mensagem="Carregando métricas..." />
      </View>
    );
  }

  const metricasFormatadas = metricas ? formatarMetricas(metricas) : null;

  return (
    <View style={styles.container}>
      <AppHeader
        titulo="Dashboard"
        subtitulo="Visão geral do negócio"
        acoes={[{ icone: 'refresh', onPress: recarregar, rotuloAcessibilidade: 'Atualizar' }]}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Cards de métricas */}
        <View style={styles.metricasGrid}>
          <MetricaCard
            titulo="Pedidos hoje"
            valor={metricasFormatadas?.pedidosHoje ?? 0}
            icone="receipt"
            cor={brand.primary}
          />
          <MetricaCard
            titulo="Faturamento"
            valor={metricasFormatadas?.faturamentoHojeFormatado ?? 'R$ 0,00'}
            icone="cash"
            cor={brand.success}
          />
          <MetricaCard
            titulo="Pendentes"
            valor={metricasFormatadas?.pedidosPendentes ?? 0}
            icone="clock-outline"
            cor={brand.secondary}
          />
        </View>

        {/* Produtos mais vendidos */}
        {metricasFormatadas && metricasFormatadas.produtosMaisVendidos.length > 0 && (
          <>
            <Text variant="titleSmall" style={styles.secao}>
              Produtos mais vendidos
            </Text>

            <AppCard>
              {metricasFormatadas.produtosMaisVendidos.map((produto, index) => (
                <View key={produto.id}>
                  <ProdutoLinha produto={produto} posicao={index + 1} />
                  {index < metricasFormatadas.produtosMaisVendidos.length - 1 && (
                    <Divider style={styles.divisor} />
                  )}
                </View>
              ))}
            </AppCard>
          </>
        )}

        {/* Navegação para CRUDs - será implementado nas próximas etapas */}
        <Text variant="titleSmall" style={styles.secao}>
          Gerenciamento
        </Text>

        <AppCard>
          <CRUDItem titulo="Produtos" descricao="Gerenciar cardápio" icone="hamburger" />
          <Divider style={styles.divisor} />
          <CRUDItem titulo="Categorias" descricao="Organizar categorias" icone="tag" />
          <Divider style={styles.divisor} />
          <CRUDItem titulo="Promoções" descricao="Criar promoções" icone="percent" />
          <Divider style={styles.divisor} />
          <CRUDItem titulo="Cupons" descricao="Gerenciar cupons" icone="ticket-percent" />
        </AppCard>
      </ScrollView>
    </View>
  );
}

function MetricaCard({
  titulo,
  valor,
  icone,
  cor,
}: {
  titulo: string;
  valor: string | number;
  icone: keyof typeof MaterialCommunityIcons.glyphMap;
  cor: string;
}) {
  return (
    <AppCard style={styles.metricaCard}>
      <MaterialCommunityIcons name={icone} size={32} color={cor} />
      <Text variant="headlineSmall" style={styles.metricaValor}>
        {valor}
      </Text>
      <Text variant="bodySmall" style={styles.metricaTitulo}>
        {titulo}
      </Text>
    </AppCard>
  );
}

function ProdutoLinha({
  produto,
  posicao,
}: {
  produto: { nome: string; quantidadeVendida: number; totalVendidoFormatado: string };
  posicao: number;
}) {
  return (
    <View style={styles.produtoLinha}>
      <View style={styles.posicao}>
        <Text variant="titleMedium" style={styles.posicaoTexto}>
          {posicao}
        </Text>
      </View>
      <View style={styles.produtoInfo}>
        <Text variant="bodyLarge" style={styles.produtoNome}>
          {produto.nome}
        </Text>
        <Text variant="bodySmall" style={styles.produtoVendas}>
          {produto.quantidadeVendida} vendidos · {produto.totalVendidoFormatado}
        </Text>
      </View>
    </View>
  );
}

function CRUDItem({
  titulo,
  descricao,
  icone,
}: {
  titulo: string;
  descricao: string;
  icone: keyof typeof MaterialCommunityIcons.glyphMap;
}) {
  return (
    <View style={styles.crudItem}>
      <View style={styles.crudInfo}>
        <MaterialCommunityIcons name={icone} size={24} color={brand.primary} />
        <View style={styles.crudTexto}>
          <Text variant="bodyLarge" style={styles.crudTitulo}>
            {titulo}
          </Text>
          <Text variant="bodySmall" style={styles.crudDescricao}>
            {descricao}
          </Text>
        </View>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={24} color={neutral.onSurfaceVariant} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  metricasGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  metricaCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
  },
  metricaValor: {
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  metricaTitulo: {
    color: neutral.onSurfaceVariant,
    marginTop: 2,
  },
  secao: {
    fontWeight: '700',
    color: neutral.onSurface,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  divisor: { marginVertical: spacing.sm },
  produtoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  posicao: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: brand.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posicaoTexto: {
    color: brand.primary,
    fontWeight: '700',
  },
  produtoInfo: { flex: 1 },
  produtoNome: { fontWeight: '600' },
  produtoVendas: {
    color: neutral.onSurfaceVariant,
    marginTop: 2,
  },
  crudItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  crudInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  crudTexto: { flex: 1 },
  crudTitulo: { fontWeight: '600' },
  crudDescricao: {
    color: neutral.onSurfaceVariant,
  },
});

