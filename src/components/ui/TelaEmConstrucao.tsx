import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthStore } from '@/stores/authStore';
import { brand, neutral, radius, spacing } from '@/theme';

interface TelaEmConstrucaoProps {
  titulo: string;
  descricao: string;
  /** Nome do ícone no MaterialCommunityIcons. */
  icone: keyof typeof MaterialCommunityIcons.glyphMap;
  /** Fase do checklist em que esta área será construída (ex.: 'Fase 6'). */
  fase: string;
}

/**
 * Placeholder das áreas ainda não implementadas (Fases 6 a 9).
 *
 * Existe para que os quatro grupos de rotas sejam navegáveis e o controle de
 * acesso possa ser testado de ponta a ponta desde já. Cada tela real substitui
 * este componente na sua fase; ao final da Fase 9 ele deixa de ser usado.
 *
 * Também expõe o logout — necessário para trocar de papel durante os testes.
 */
export function TelaEmConstrucao({ titulo, descricao, icone, fase }: TelaEmConstrucaoProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const usuario = useAuthStore((estado) => estado.usuario);
  const sair = useAuthStore((estado) => estado.sair);

  // Não é preciso navegar após o logout: com `usuario = null`, o GuardaDeRota
  // deste grupo redireciona sozinho para o login.
  async function handleSair() {
    await sair();
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <Card mode="contained" style={styles.card}>
        <Card.Content style={styles.conteudo}>
          <View style={styles.iconeContainer}>
            <MaterialCommunityIcons name={icone} size={40} color={brand.primary} />
          </View>

          <Text variant="headlineSmall" style={styles.titulo}>
            {titulo}
          </Text>
          <Text variant="bodyMedium" style={styles.descricao}>
            {descricao}
          </Text>

          <Chip icon="hammer-wrench" style={styles.chip}>
            Em construção — {fase}
          </Chip>
        </Card.Content>
      </Card>

      <Card mode="outlined" style={styles.card}>
        <Card.Content>
          <Text variant="labelSmall" style={styles.rotulo}>
            SESSÃO ATIVA
          </Text>
          <Text variant="titleMedium" style={styles.nome}>
            {usuario?.nome}
          </Text>
          <Text variant="bodySmall" style={styles.email}>
            {usuario?.email}
          </Text>
          <Chip compact style={styles.chipTipo}>
            {usuario?.tipo}
          </Chip>
        </Card.Content>
      </Card>

      {/* Atalho de desenvolvimento — removido junto com esta tela na Fase 10. */}
      <Button
        mode="contained-tonal"
        icon="palette-outline"
        onPress={() => router.push('/showroom')}
        style={styles.botaoShowroom}
      >
        Ver design system (Fase 5)
      </Button>

      <Button mode="outlined" icon="logout" onPress={handleSair} style={styles.botaoSair}>
        Sair
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: neutral.background,
    padding: spacing.md,
    gap: spacing.md,
  },
  card: { backgroundColor: neutral.surface, borderRadius: radius.md },
  conteudo: { alignItems: 'center', paddingVertical: spacing.md },
  iconeContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.primaryLight,
    marginBottom: spacing.md,
  },
  titulo: { fontWeight: '700', color: neutral.onSurface },
  descricao: {
    color: neutral.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  chip: { marginTop: spacing.md, backgroundColor: neutral.surfaceVariant },
  rotulo: { color: neutral.onSurfaceVariant },
  nome: { fontWeight: '700', marginTop: spacing.xs },
  email: { color: neutral.onSurfaceVariant },
  chipTipo: { alignSelf: 'flex-start', marginTop: spacing.sm },
  botaoShowroom: { marginTop: 'auto' },
  botaoSair: { marginBottom: spacing.md },
});
