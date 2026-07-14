import { StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import { brand, neutral, radius, spacing } from '@/theme';

interface QuantitySelectorProps {
  quantidade: number;
  onAlterar: (novaQuantidade: number) => void;
  minimo?: number;
  maximo?: number;
  compacto?: boolean;
}

/**
 * Seletor de quantidade ( − 1 + ).
 *
 * Usado na tela de produto e no carrinho. A regra de limites vive aqui: o botão
 * "−" desabilita no mínimo e o "+" no máximo, então nenhuma tela precisa
 * lembrar de validar — e o carrinho jamais recebe quantidade 0 ou negativa
 * (que o CHECK do banco rejeitaria).
 *
 * No carrinho o mínimo é 1: remover o item é uma ação explícita (lixeira), não
 * um efeito colateral de apertar "−" muitas vezes.
 */
export function QuantitySelector({
  quantidade,
  onAlterar,
  minimo = 1,
  maximo = 99,
  compacto = false,
}: QuantitySelectorProps) {
  const tamanho = compacto ? 18 : 22;

  return (
    <View style={[styles.container, compacto && styles.compacto]}>
      <IconButton
        icon="minus"
        size={tamanho}
        mode="contained-tonal"
        disabled={quantidade <= minimo}
        onPress={() => onAlterar(quantidade - 1)}
        accessibilityLabel="Diminuir quantidade"
        style={styles.botao}
      />

      <Text
        variant={compacto ? 'bodyLarge' : 'titleMedium'}
        style={styles.quantidade}
        // Anuncia a quantidade atual quando o valor muda (leitores de tela).
        accessibilityLabel={`Quantidade: ${quantidade}`}
      >
        {quantidade}
      </Text>

      <IconButton
        icon="plus"
        size={tamanho}
        mode="contained"
        containerColor={brand.primary}
        iconColor={neutral.white}
        disabled={quantidade >= maximo}
        onPress={() => onAlterar(quantidade + 1)}
        accessibilityLabel="Aumentar quantidade"
        style={styles.botao}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: neutral.surface,
    borderRadius: radius.full,
  },
  compacto: { transform: [{ scale: 0.9 }] },
  botao: { margin: 0 },
  quantidade: {
    minWidth: 32,
    textAlign: 'center',
    fontWeight: '700',
    paddingHorizontal: spacing.xs,
  },
});
