import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Divider, Text } from 'react-native-paper';

import { CartItem, ProductCard, StatusBadge } from '@/components/domain';
import {
  AppButton,
  AppCard,
  AppHeader,
  EmptyState,
  Loading,
  QuantitySelector,
  SearchBar,
} from '@/components/ui';
import { useDebounce } from '@/hooks/useDebounce';
import { useConfirmar, useToast } from '@/stores/uiStore';
import { neutral, spacing } from '@/theme';
import { StatusPedido, type ItemCarrinho, type Produto } from '@/types';
import { formatarDataHora, formatarMoeda } from '@/utils/format';

/**
 * Showroom do design system (tela de desenvolvimento).
 *
 * Serve para inspecionar os componentes isoladamente, sem depender de ter dados
 * reais no banco — é o que permite validar visualmente a Fase 5 antes das telas
 * de verdade existirem. Deve ser removida na Fase 10.
 */

const PRODUTO_EXEMPLO: Produto = {
  id: 1,
  categoriaId: 1,
  nome: 'Pizza Margherita',
  descricao: 'Molho de tomate italiano, mussarela de búfala e manjericão fresco colhido na hora.',
  preco: 44.9,
  imagem: null,
  ativo: true,
};

const ITEM_EXEMPLO: ItemCarrinho = {
  id: '1',
  produtoId: 1,
  nome: 'Bacon Supreme',
  precoUnitario: 34.9,
  quantidade: 2,
  observacao: 'Sem cebola, ponto da carne bem passado',
  imagem: null,
  categoriaIcone: 'hamburger',
};

const TODOS_OS_STATUS = Object.values(StatusPedido);

export default function ShowroomScreen() {
  const mostrarToast = useToast();
  const confirmar = useConfirmar();

  const [busca, setBusca] = useState('');
  const [quantidade, setQuantidade] = useState(1);
  const [quantidadeItem, setQuantidadeItem] = useState(ITEM_EXEMPLO.quantidade);

  // Demonstra o debounce: o valor abaixo só acompanha a digitação após 300ms parado.
  const buscaComDebounce = useDebounce(busca, 300);

  async function testarConfirmacao() {
    const confirmado = await confirmar({
      titulo: 'Remover item?',
      mensagem: 'Esta ação não pode ser desfeita.',
      textoConfirmar: 'Remover',
      destrutivo: true,
    });

    mostrarToast(confirmado ? 'Item removido' : 'Ação cancelada', confirmado ? 'sucesso' : 'info');
  }

  return (
    <View style={styles.container}>
      <AppHeader
        titulo="Design System"
        subtitulo="Fase 5 — componentes"
        voltar
        acoes={[
          {
            icone: 'information-outline',
            onPress: () => mostrarToast('Todos os componentes desta tela são reutilizáveis.'),
            rotuloAcessibilidade: 'Sobre esta tela',
          },
        ]}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Secao titulo="Botões">
          <AppButton
            variante="primario"
            bloco
            onPress={() => mostrarToast('Pedido confirmado!', 'sucesso')}
          >
            Primário (toast de sucesso)
          </AppButton>
          <AppButton
            variante="secundario"
            bloco
            onPress={() => mostrarToast('Isto é um aviso.', 'info')}
          >
            Secundário (toast info)
          </AppButton>
          <AppButton
            variante="perigo"
            bloco
            onPress={() => mostrarToast('Falha ao processar.', 'erro')}
          >
            Perigo (toast de erro)
          </AppButton>
          <AppButton variante="texto" onPress={testarConfirmacao}>
            Texto (abre confirmação)
          </AppButton>
          <AppButton variante="primario" bloco loading disabled>
            Carregando
          </AppButton>
        </Secao>

        <Secao titulo="Busca com debounce">
          <SearchBar valor={busca} onChange={setBusca} placeholder="Buscar produtos..." />
          <Text variant="bodySmall" style={styles.legenda}>
            Digitado: &quot;{busca}&quot;{'\n'}
            Após debounce (300ms): &quot;{buscaComDebounce}&quot;
          </Text>
        </Secao>

        <Secao titulo="Seletor de quantidade">
          <QuantitySelector quantidade={quantidade} onAlterar={setQuantidade} maximo={5} />
          <Text variant="bodySmall" style={styles.legenda}>
            Mínimo 1, máximo 5 — os botões desabilitam nos limites.
          </Text>
        </Secao>

        <Secao titulo="Card de produto">
          <ProductCard
            produto={PRODUTO_EXEMPLO}
            categoriaIcone="pizza"
            onPress={() => mostrarToast('Abriria os detalhes do produto')}
            onAdicionar={() => mostrarToast('Pizza Margherita adicionada!', 'sucesso')}
          />
          <ProductCard
            produto={{ ...PRODUTO_EXEMPLO, id: 2, nome: 'Pizza Calabresa', preco: 42.9 }}
            categoriaIcone="pizza"
            promocao={15}
            onPress={() => mostrarToast('Produto em promoção')}
            onAdicionar={() => mostrarToast('Pizza Calabresa adicionada!', 'sucesso')}
          />
        </Secao>

        <Secao titulo="Item do carrinho">
          <CartItem
            item={{ ...ITEM_EXEMPLO, quantidade: quantidadeItem }}
            onAlterarQuantidade={setQuantidadeItem}
            onRemover={testarConfirmacao}
          />
        </Secao>

        <Secao titulo="Status do pedido">
          <View style={styles.badges}>
            {TODOS_OS_STATUS.map((status) => (
              <StatusBadge key={status} status={status} />
            ))}
          </View>
        </Secao>

        <Secao titulo="Formatadores">
          <AppCard>
            <Text variant="bodyMedium">{formatarMoeda(1234.5)}</Text>
            <Text variant="bodyMedium">{formatarMoeda(44.9)}</Text>
            <Text variant="bodyMedium">{formatarDataHora('2026-07-13 14:32:05')}</Text>
          </AppCard>
        </Secao>

        <Secao titulo="Loading">
          <AppCard>
            <Loading mensagem="Carregando cardápio..." />
          </AppCard>
        </Secao>

        <Secao titulo="Estado vazio">
          <AppCard style={styles.cardVazio}>
            <EmptyState
              icone="cart-outline"
              titulo="Seu carrinho está vazio"
              descricao="Adicione produtos do cardápio para fazer seu pedido."
              acao={{ rotulo: 'Ver cardápio', onPress: () => mostrarToast('Iria para a Home') }}
            />
          </AppCard>
        </Secao>
      </ScrollView>
    </View>
  );
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <View style={styles.secao}>
      <Text variant="titleSmall" style={styles.secaoTitulo}>
        {titulo.toUpperCase()}
      </Text>
      <Divider style={styles.divisor} />
      <View style={styles.secaoConteudo}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { padding: spacing.md, paddingBottom: spacing.xxl },
  secao: { marginBottom: spacing.lg },
  secaoTitulo: { color: neutral.onSurfaceVariant, fontWeight: '700', letterSpacing: 1 },
  divisor: { marginTop: spacing.xs, marginBottom: spacing.sm },
  secaoConteudo: { gap: spacing.sm },
  legenda: { color: neutral.onSurfaceVariant },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cardVazio: { height: 320 },
});
