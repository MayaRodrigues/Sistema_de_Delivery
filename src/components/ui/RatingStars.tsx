import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { brand, neutral, spacing } from '@/theme';

interface RatingStarsProps {
  nota: number;
  /** Ausente = somente leitura (exibição da nota já dada). */
  onAlterar?: (nota: number) => void;
  tamanho?: number;
}

const ESTRELAS = [1, 2, 3, 4, 5];

/**
 * Estrelas de avaliação (1 a 5).
 *
 * Serve tanto para COLETAR quanto para EXIBIR a nota: sem `onAlterar`, vira
 * somente leitura e as estrelas deixam de ser tocáveis (incluindo para leitores
 * de tela, via `accessibilityRole`).
 */
export function RatingStars({ nota, onAlterar, tamanho = 36 }: RatingStarsProps) {
  const somenteLeitura = !onAlterar;

  return (
    <View style={styles.container}>
      {ESTRELAS.map((valor) => {
        const preenchida = valor <= nota;

        return (
          <Pressable
            key={valor}
            onPress={() => onAlterar?.(valor)}
            disabled={somenteLeitura}
            hitSlop={4}
            accessibilityRole={somenteLeitura ? 'image' : 'button'}
            accessibilityLabel={
              somenteLeitura ? `Nota ${nota} de 5` : `Dar nota ${valor} de 5`
            }
          >
            <MaterialCommunityIcons
              name={preenchida ? 'star' : 'star-outline'}
              size={tamanho}
              color={preenchida ? brand.secondary : neutral.outline}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', gap: spacing.xs },
});
