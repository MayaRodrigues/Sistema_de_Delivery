import { zodResolver } from '@hookform/resolvers/zod';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';

import { FormInput } from '@/components/ui';
import { APP_CONFIG } from '@/constants/app';
import { ROTA_INICIAL } from '@/constants/rotas';
import { useAuthService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';
import { loginSchema, type LoginForm } from '@/validations/auth';

/** Atalhos das contas do seed — aceleram a avaliação do projeto. */
const CONTAS_TESTE = [
  { rotulo: 'Cliente', email: 'cliente@teste.com' },
  { rotulo: 'Cozinha', email: 'cozinha@teste.com' },
  { rotulo: 'Entregador', email: 'entregador@teste.com' },
  { rotulo: 'Admin', email: 'admin@teste.com' },
];

export default function LoginScreen() {
  const router = useRouter();
  const authService = useAuthService();
  const entrar = useAuthStore((estado) => estado.entrar);
  const mostrarToast = useToast();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', senha: '' },
  });

  async function onSubmit(dados: LoginForm) {
    try {
      const usuario = await authService.login(dados.email, dados.senha);
      await entrar(usuario);

      // `replace` (e não `push`): o login sai do histórico, então o botão
      // "voltar" no Android não retorna para cá depois de autenticado.
      router.replace(ROTA_INICIAL[usuario.tipo]);
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
    }
  }

  function preencherConta(email: string) {
    setValue('email', email);
    setValue('senha', '123456');
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      // No iOS o teclado cobre os campos; 'padding' encolhe a tela. No Android
      // o próprio sistema já redimensiona a janela.
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cabecalho}>
          <View style={styles.logo}>
            <MaterialCommunityIcons name="silverware-fork-knife" size={40} color={neutral.white} />
          </View>
          <Text variant="headlineMedium" style={styles.titulo}>
            {APP_CONFIG.nome}
          </Text>
          <Text variant="bodyMedium" style={styles.subtitulo}>
            Entre para fazer seu pedido
          </Text>
        </View>

        <FormInput
          control={control}
          name="email"
          label="E-mail"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          left={<TextInput.Icon icon="email-outline" />}
        />

        <FormInput
          control={control}
          name="senha"
          label="Senha"
          senha
          autoComplete="current-password"
        />

        <Link href="/(auth)/esqueci-senha" asChild>
          <Button mode="text" compact style={styles.esqueciSenha}>
            Esqueci minha senha
          </Button>
        </Link>

        <Button
          mode="contained"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          // Bloquear durante o envio evita duplo submit (duplo clique rápido).
          disabled={isSubmitting}
          style={styles.botao}
          contentStyle={styles.botaoConteudo}
        >
          Entrar
        </Button>

        <View style={styles.rodape}>
          <Text variant="bodyMedium">Não tem uma conta?</Text>
          <Link href="/(auth)/cadastro" asChild>
            <Button mode="text" compact>
              Cadastre-se
            </Button>
          </Link>
        </View>

        <View style={styles.contasTeste}>
          <Text variant="labelSmall" style={styles.contasTesteTitulo}>
            CONTAS DE TESTE (senha: 123456)
          </Text>
          <View style={styles.contasTesteBotoes}>
            {CONTAS_TESTE.map((conta) => (
              <Button
                key={conta.email}
                mode="outlined"
                compact
                onPress={() => preencherConta(conta.email)}
                style={styles.contaBotao}
              >
                {conta.rotulo}
              </Button>
            ))}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  cabecalho: { alignItems: 'center', marginBottom: spacing.xl },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.primary,
    marginBottom: spacing.md,
  },
  titulo: { fontWeight: '700', color: neutral.onSurface },
  subtitulo: { color: neutral.onSurfaceVariant, marginTop: spacing.xs },
  esqueciSenha: { alignSelf: 'flex-end', marginBottom: spacing.sm },
  botao: { marginTop: spacing.xs },
  botaoConteudo: { paddingVertical: spacing.xs },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  contasTeste: {
    marginTop: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: neutral.outline,
  },
  contasTesteTitulo: {
    textAlign: 'center',
    color: neutral.onSurfaceVariant,
    marginBottom: spacing.sm,
  },
  contasTesteBotoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  contaBotao: { borderColor: neutral.outline },
});
