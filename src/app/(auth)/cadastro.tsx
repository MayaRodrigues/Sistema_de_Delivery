import { MaterialCommunityIcons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, IconButton, Text } from 'react-native-paper';

import { FormInput } from '@/components/ui';
import { ROTA_INICIAL } from '@/constants/rotas';
import { useAuthService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/stores/uiStore';
import { neutral, spacing } from '@/theme';
import { cadastroSchema, type CadastroForm } from '@/validations/auth';

/**
 * Cadastro de cliente.
 *
 * O tipo do usuário NÃO vem do formulário: o AuthService força `cliente` em
 * todo autocadastro. Contas de cozinha, entregador e admin nascem do seed ou
 * são criadas pelo administrador.
 *
 * Após cadastrar, o usuário já entra logado — evita obrigá-lo a digitar as
 * mesmas credenciais duas vezes seguidas.
 */
export default function CadastroScreen() {
  const router = useRouter();
  const authService = useAuthService();
  const entrar = useAuthStore((estado) => estado.entrar);
  const mostrarToast = useToast();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<CadastroForm>({
    resolver: zodResolver(cadastroSchema),
    defaultValues: { nome: '', email: '', telefone: '', senha: '', confirmarSenha: '' },
  });

  async function onSubmit(dados: CadastroForm) {
    try {
      const usuario = await authService.cadastrar(dados);
      await entrar(usuario);
      mostrarToast(`Bem-vindo, ${usuario.nome.split(' ')[0]}!`, 'sucesso');
      router.replace(ROTA_INICIAL[usuario.tipo]);
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topo}>
          <IconButton icon="arrow-left" size={24} onPress={() => router.back()} />
        </View>

        <View style={styles.cabecalho}>
          <MaterialCommunityIcons name="account-plus-outline" size={40} color={neutral.onSurface} />
          <Text variant="headlineSmall" style={styles.titulo}>
            Criar conta
          </Text>
          <Text variant="bodyMedium" style={styles.subtitulo}>
            Leve o sabor da região até sua casa
          </Text>
        </View>

        <FormInput control={control} name="nome" label="Nome completo" autoComplete="name" />

        <FormInput
          control={control}
          name="email"
          label="E-mail"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />

        <FormInput
          control={control}
          name="telefone"
          label="Telefone"
          keyboardType="phone-pad"
          autoComplete="tel"
          placeholder="(11) 99999-9999"
        />

        <FormInput control={control} name="senha" label="Senha" senha autoComplete="new-password" />

        <FormInput control={control} name="confirmarSenha" label="Confirmar senha" senha />

        <Button
          mode="contained"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          disabled={isSubmitting}
          style={styles.botao}
          contentStyle={styles.botaoConteudo}
        >
          Cadastrar
        </Button>

        <View style={styles.rodape}>
          <Text variant="bodyMedium">Já tem uma conta?</Text>
          <Button mode="text" compact onPress={() => router.back()}>
            Entrar
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { flexGrow: 1, padding: spacing.lg, paddingTop: spacing.sm },
  topo: { alignItems: 'flex-start', marginLeft: -spacing.sm },
  cabecalho: { alignItems: 'center', marginBottom: spacing.lg },
  titulo: { fontWeight: '700', color: neutral.onSurface, marginTop: spacing.sm },
  subtitulo: { color: neutral.onSurfaceVariant, marginTop: spacing.xs },
  botao: { marginTop: spacing.md },
  botaoConteudo: { paddingVertical: spacing.xs },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
});
