import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Divider, Text } from 'react-native-paper';

import { AppButton, AppCard, AppHeader, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { usePerfilService } from '@/hooks/useServices';
import { formatarEndereco } from '@/services/PerfilService';
import { useAuthStore } from '@/stores/authStore';
import { useConfirmar } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';

/**
 * Perfil do cliente: dados, endereço e logout.
 *
 * Após o logout, `usuario` vira `null` e o GuardaDeRota deste grupo redireciona
 * sozinho para o login — não é preciso navegar manualmente.
 */
export default function PerfilScreen() {
  const router = useRouter();
  const perfilService = usePerfilService();
  const confirmar = useConfirmar();

  const usuario = useAuthStore((estado) => estado.usuario);
  const sair = useAuthStore((estado) => estado.sair);

  const carregarEndereco = useCallback(
    () => (usuario ? perfilService.buscarEndereco(usuario.id) : Promise.resolve(null)),
    [perfilService, usuario],
  );

  const { dados: endereco, carregando, recarregar } = useAsync(carregarEndereco);

  // Ao voltar da tela de edição, os dados precisam refletir o que foi salvo.
  useFocusEffect(
    useCallback(() => {
      recarregar();
    }, [recarregar]),
  );

  async function handleSair() {
    const confirmado = await confirmar({
      titulo: 'Sair da conta?',
      mensagem: 'Você precisará entrar novamente para fazer pedidos.',
      textoConfirmar: 'Sair',
      destrutivo: true,
    });

    if (confirmado) await sair();
  }

  return (
    <View style={styles.container}>
      <AppHeader
        titulo="Meu perfil"
        acoes={[
          {
            icone: 'pencil-outline',
            onPress: () => router.push('/(cliente)/perfil-editar'),
            rotuloAcessibilidade: 'Editar perfil',
          },
        ]}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <AppCard>
          <View style={styles.cabecalho}>
            <View style={styles.avatar}>
              <Text variant="headlineSmall" style={styles.avatarTexto}>
                {usuario?.nome.charAt(0).toUpperCase()}
              </Text>
            </View>

            <View style={styles.info}>
              <Text variant="titleMedium" style={styles.nome}>
                {usuario?.nome}
              </Text>
              <Text variant="bodySmall" style={styles.email}>
                {usuario?.email}
              </Text>
            </View>
          </View>

          <Divider style={styles.divisor} />

          <Campo icone="phone-outline" rotulo="Telefone" valor={usuario?.telefone ?? 'Não informado'} />
        </AppCard>

        <Text variant="titleSmall" style={styles.secao}>
          Endereço de entrega
        </Text>

        <AppCard>
          {carregando ? (
            <Loading />
          ) : endereco ? (
            <Campo
              icone="map-marker-outline"
              rotulo="Endereço principal"
              valor={formatarEndereco(endereco)}
            />
          ) : (
            <Campo
              icone="map-marker-off-outline"
              rotulo="Nenhum endereço salvo"
              valor="Ele será salvo automaticamente no seu primeiro pedido."
            />
          )}
        </AppCard>

        <AppButton
          variante="secundario"
          bloco
          icon="pencil"
          style={styles.acao}
          onPress={() => router.push('/(cliente)/perfil-editar')}
        >
          Editar dados
        </AppButton>

        <AppButton variante="perigo" bloco icon="logout" style={styles.acao} onPress={handleSair}>
          Sair da conta
        </AppButton>
      </ScrollView>
    </View>
  );
}

function Campo({
  icone,
  rotulo,
  valor,
}: {
  icone: keyof typeof MaterialCommunityIcons.glyphMap;
  rotulo: string;
  valor: string;
}) {
  return (
    <View style={styles.campo}>
      <MaterialCommunityIcons name={icone} size={20} color={neutral.onSurfaceVariant} />

      <View style={styles.campoTexto}>
        <Text variant="labelSmall" style={styles.campoRotulo}>
          {rotulo.toUpperCase()}
        </Text>
        <Text variant="bodyMedium">{valor}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { padding: spacing.md },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.primary,
  },
  avatarTexto: { color: neutral.white, fontWeight: '700' },
  info: { flex: 1 },
  nome: { fontWeight: '700' },
  email: { color: neutral.onSurfaceVariant },
  divisor: { marginVertical: spacing.md },
  campo: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  campoTexto: { flex: 1 },
  campoRotulo: { color: neutral.onSurfaceVariant, letterSpacing: 0.5 },
  secao: {
    fontWeight: '700',
    color: neutral.onSurface,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  acao: { marginTop: spacing.md },
});
