import { StyleSheet } from 'react-native';
import { Button, type ButtonProps } from 'react-native-paper';

import { brand, radius, spacing } from '@/theme';

export type VarianteBotao = 'primario' | 'secundario' | 'texto' | 'perigo';

interface AppButtonProps extends Omit<ButtonProps, 'mode' | 'children'> {
  children: string;
  variante?: VarianteBotao;
  /** Ocupa toda a largura disponível (padrão em botões de ação principal). */
  bloco?: boolean;
}

/**
 * Botão padronizado do app.
 *
 * Envolve o Button do Paper para que o resto do código nunca precise decidir
 * `mode`, altura ou cor: escolhe-se a INTENÇÃO ("perigo") e não a aparência
 * ("contained + vermelho"). Se amanhã o botão destrutivo virar outlined, muda
 * aqui — e muda em todo o app.
 */
export function AppButton({
  children,
  variante = 'primario',
  bloco = false,
  style,
  ...props
}: AppButtonProps) {
  const modo: ButtonProps['mode'] =
    variante === 'texto' ? 'text' : variante === 'secundario' ? 'outlined' : 'contained';

  return (
    <Button
      mode={modo}
      buttonColor={variante === 'perigo' ? brand.error : undefined}
      style={[styles.botao, bloco && styles.bloco, style]}
      contentStyle={styles.conteudo}
      labelStyle={styles.label}
      {...props}
    >
      {children}
    </Button>
  );
}

const styles = StyleSheet.create({
  botao: { borderRadius: radius.sm },
  bloco: { width: '100%' },
  // Altura mínima de 48dp: alvo de toque recomendado pelo Material Design.
  conteudo: { paddingVertical: spacing.xs, minHeight: 48 },
  label: { fontWeight: '600', fontSize: 15 },
});
