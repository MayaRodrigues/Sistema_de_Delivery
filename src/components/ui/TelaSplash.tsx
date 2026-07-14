import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';

import { APP_CONFIG } from '@/constants/app';
import { brand, neutral, spacing } from '@/theme';

/**
 * Tela de marca exibida durante a inicialização (abertura do banco, migrations,
 * seed e restauração da sessão). Reaproveitada como fallback do Suspense e do
 * bootstrap de autenticação — o usuário vê uma identidade visual coerente em
 * vez de um spinner solto ou uma tela branca.
 */
export function TelaSplash() {
  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <MaterialCommunityIcons name="silverware-fork-knife" size={56} color={brand.primary} />
      </View>

      <Text variant="headlineMedium" style={styles.titulo}>
        {APP_CONFIG.nome}
      </Text>
      <Text variant="bodyMedium" style={styles.slogan}>
        {APP_CONFIG.slogan}
      </Text>

      <ActivityIndicator animating color={neutral.white} style={styles.loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.primary,
    padding: spacing.lg,
  },
  logo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: neutral.white,
    marginBottom: spacing.lg,
  },
  titulo: { color: neutral.white, fontWeight: '700' },
  slogan: { color: neutral.white, opacity: 0.9, marginTop: spacing.xs },
  loading: { marginTop: spacing.xl },
});
