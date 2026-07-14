import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { neutral, spacing } from '@/theme';

import { AppButton } from './AppButton';

interface EmptyStateProps {
  icone: keyof typeof MaterialCommunityIcons.glyphMap;
  titulo: string;
  descricao: string;
  /** Ação de saída do vazio (ex.: "Ver cardápio" num carrinho vazio). */
  acao?: { rotulo: string; onPress: () => void };
}

/**
 * Estado vazio padronizado.
 *
 * Um bom empty state responde a três perguntas: o que é isto, por que está
 * vazio e o que eu faço agora — daí `titulo`, `descricao` e `acao`. Uma lista
 * vazia sem explicação é indistinguível de um bug para o usuário.
 */
export function EmptyState({ icone, titulo, descricao, acao }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.circulo}>
        <MaterialCommunityIcons name={icone} size={48} color={neutral.onSurfaceVariant} />
      </View>

      <Text variant="titleMedium" style={styles.titulo}>
        {titulo}
      </Text>

      <Text variant="bodyMedium" style={styles.descricao}>
        {descricao}
      </Text>

      {acao && (
        <AppButton variante="primario" onPress={acao.onPress} style={styles.botao}>
          {acao.rotulo}
        </AppButton>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  circulo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: neutral.surfaceVariant,
    marginBottom: spacing.md,
  },
  titulo: { fontWeight: '700', color: neutral.onSurface, textAlign: 'center' },
  descricao: {
    color: neutral.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.xs,
    maxWidth: 280,
  },
  botao: { marginTop: spacing.lg },
});
