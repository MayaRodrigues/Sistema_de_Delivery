import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Surface, TouchableRipple } from 'react-native-paper';

import { neutral, radius, spacing } from '@/theme';

interface AppCardProps extends PropsWithChildren {
  /** Se informado, o card inteiro vira área de toque (com ripple do Material). */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Remove o padding interno — útil quando o filho é uma imagem sangrada. */
  semPadding?: boolean;
}

/**
 * Card padronizado: superfície, elevação, raio e padding consistentes.
 *
 * Quando recebe `onPress`, usa `TouchableRipple` (feedback tátil do Material)
 * em vez de `TouchableOpacity`, que apenas esmaece o conteúdo. O
 * `overflow: hidden` mantém o ripple dentro das bordas arredondadas.
 */
export function AppCard({ children, onPress, style, semPadding = false }: AppCardProps) {
  const estiloInterno = semPadding ? undefined : styles.padding;

  return (
    <Surface elevation={1} style={[styles.card, style]}>
      {onPress ? (
        <TouchableRipple onPress={onPress} style={estiloInterno}>
          <View>{children}</View>
        </TouchableRipple>
      ) : (
        <View style={estiloInterno}>{children}</View>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: neutral.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  padding: { padding: spacing.md },
});
