import { MaterialCommunityIcons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Banner, Button, IconButton, Text } from 'react-native-paper';

import { FormInput } from '@/components/ui';
import { useAuthService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useToast } from '@/stores/uiStore';
import { brand, neutral, spacing } from '@/theme';
import { recuperarSenhaSchema, type RecuperarSenhaForm } from '@/validations/auth';

/**
 * Recuperação de senha — SIMULADA, conforme o escopo da disciplina.
 *
 * Sem backend não há como enviar e-mail nem validar um token de uso único, e
 * fingir que enviamos um código seria pior do que ser honesto: o app declara na
 * própria tela que a redefinição é local. O banner deixa isso explícito para
 * quem estiver avaliando o projeto.
 */
export default function EsqueciSenhaScreen() {
  const router = useRouter();
  const authService = useAuthService();
  const mostrarToast = useToast();

  /** Trava o botão após o sucesso, evitando redefinir duas vezes na saída da tela. */
  const [sucesso, setSucesso] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RecuperarSenhaForm>({
    resolver: zodResolver(recuperarSenhaSchema),
    defaultValues: { email: '', novaSenha: '', confirmarSenha: '' },
  });

  async function onSubmit(dados: RecuperarSenhaForm) {
    try {
      await authService.redefinirSenha(dados.email, dados.novaSenha);
      setSucesso(true);
      mostrarToast('Senha redefinida! Faça login com a nova senha.', 'sucesso');

      // Dá tempo de ler a confirmação antes de voltar ao login.
      setTimeout(() => router.back(), 1500);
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
          <MaterialCommunityIcons name="lock-reset" size={40} color={brand.primary} />
          <Text variant="headlineSmall" style={styles.titulo}>
            Redefinir senha
          </Text>
        </View>

        <Banner visible icon="information-outline" style={styles.banner}>
          Recuperação simulada: sem servidor de e-mail, a nova senha é aplicada localmente após
          confirmarmos que o e-mail existe.
        </Banner>

        <FormInput
          control={control}
          name="email"
          label="E-mail cadastrado"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <FormInput control={control} name="novaSenha" label="Nova senha" senha />

        <FormInput control={control} name="confirmarSenha" label="Confirmar nova senha" senha />

        <Button
          mode="contained"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          disabled={isSubmitting || sucesso}
          style={styles.botao}
          contentStyle={styles.botaoConteudo}
        >
          Redefinir senha
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { flexGrow: 1, padding: spacing.lg, paddingTop: spacing.sm },
  topo: { alignItems: 'flex-start', marginLeft: -spacing.sm },
  cabecalho: { alignItems: 'center', marginBottom: spacing.md },
  titulo: { fontWeight: '700', color: neutral.onSurface, marginTop: spacing.sm },
  banner: { marginBottom: spacing.md, backgroundColor: neutral.surfaceVariant },
  botao: { marginTop: spacing.md },
  botaoConteudo: { paddingVertical: spacing.xs },
});
