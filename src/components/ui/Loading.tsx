import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';

import { brand, neutral, spacing } from '@/theme';

interface LoadingProps {
  mensagem?: string;
  /** Ocupa a tela inteira e centraliza (padrão em carregamento de listas). */
  telaCheia?: boolean;
}

/**
 * Indicador de carregamento padronizado.
 *
 * Um único componente para os dois usos (inline e tela cheia) mantém o mesmo
 * tamanho e a mesma cor de spinner em todo o app.
 */
export function Loading({ mensagem, telaCheia = false }: LoadingProps) {
  return (
    <View style={[styles.container, telaCheia && styles.telaCheia]}>
      <ActivityIndicator animating size={telaCheia ? 'large' : 'small'} color={brand.primary} />

      {mensagem && (
        <Text variant="bodyMedium" style={styles.mensagem}>
          {mensagem}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  telaCheia: { flex: 1, backgroundColor: neutral.background },
  mensagem: { marginTop: spacing.sm, color: neutral.onSurfaceVariant },
});
