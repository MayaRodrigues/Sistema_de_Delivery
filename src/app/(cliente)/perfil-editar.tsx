import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { AppButton, AppCard, AppHeader, FormInput, Loading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { usePerfilService } from '@/hooks/useServices';
import { mensagemDeErro } from '@/services/errors';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/stores/uiStore';
import { neutral, spacing } from '@/theme';
import type { EnderecoDTO } from '@/repositories/IEnderecoRepository';

/**
 * Edição de perfil do cliente.
 *
 * Permite atualizar dados pessoais e endereço de entrega. A validação é feita
 * via Zod no PerfilService, e os dados são persistidos no SQLite.
 */
export default function EditarPerfilScreen() {
  const router = useRouter();
  const perfilService = usePerfilService();
  const mostrarToast = useToast();
  const usuario = useAuthStore((estado) => estado.usuario);
  const atualizarUsuario = useAuthStore((estado) => estado.definirUsuario);

  const [nome, setNome] = useState(usuario?.nome ?? '');
  const [email, setEmail] = useState(usuario?.email ?? '');
  const [telefone, setTelefone] = useState(usuario?.telefone ?? '');

  // Campos de endereço
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [cep, setCep] = useState('');

  const [salvando, setSalvando] = useState(false);

  const carregarEndereco = useCallback(
    () => (usuario ? perfilService.buscarEndereco(usuario.id) : Promise.resolve(null)),
    [perfilService, usuario],
  );

  const { dados: endereco, carregando } = useAsync(carregarEndereco);

  // Preencher campos de endereço quando carregados
  if (endereco && !rua && !carregando) {
    setRua(endereco.rua);
    setNumero(endereco.numero);
    setBairro(endereco.bairro);
    setCidade(endereco.cidade);
    setEstado(endereco.estado);
    setCep(endereco.cep);
  }

  async function handleSalvar() {
    if (!usuario) return;

    setSalvando(true);

    try {
      // Atualizar dados pessoais
      const usuarioAtualizado = await perfilService.atualizarDados(usuario.id, {
        nome,
        email,
        telefone,
      });

      // Atualizar endereço se preenchido
      if (rua && numero && bairro && cidade && estado && cep) {
        const enderecoDados: EnderecoDTO = {
          rua,
          numero,
          bairro,
          cidade,
          estado,
          cep,
        };

        await perfilService.salvarEndereco(usuario.id, enderecoDados);
      }

      // Atualizar estado global
      atualizarUsuario(usuarioAtualizado);

      mostrarToast('Perfil atualizado com sucesso!', 'sucesso');
      router.back();
    } catch (e: unknown) {
      mostrarToast(mensagemDeErro(e), 'erro');
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={styles.container}>
        <AppHeader titulo="Editar perfil" voltar />
        <Loading telaCheia />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AppHeader titulo="Editar perfil" subtitulo="Atualize seus dados" voltar />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text variant="titleSmall" style={styles.secao}>
          Dados pessoais
        </Text>

        <AppCard>
          <FormInput
            label="Nome completo"
            value={nome}
            onChangeText={setNome}
            placeholder="Seu nome"
            autoCapitalize="words"
          />

          <FormInput
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="seu@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <FormInput
            label="Telefone"
            value={telefone}
            onChangeText={setTelefone}
            placeholder="(00) 00000-0000"
            keyboardType="phone-pad"
          />
        </AppCard>

        <Text variant="titleSmall" style={styles.secao}>
          Endereço de entrega
        </Text>

        <AppCard>
          <FormInput
            label="Rua"
            value={rua}
            onChangeText={setRua}
            placeholder="Nome da rua"
            autoCapitalize="words"
          />

          <FormInput
            label="Número"
            value={numero}
            onChangeText={setNumero}
            placeholder="123"
            keyboardType="number-pad"
          />

          <FormInput
            label="Bairro"
            value={bairro}
            onChangeText={setBairro}
            placeholder="Bairro"
            autoCapitalize="words"
          />

          <FormInput
            label="Cidade"
            value={cidade}
            onChangeText={setCidade}
            placeholder="Cidade"
            autoCapitalize="words"
          />

          <FormInput
            label="Estado"
            value={estado}
            onChangeText={setEstado}
            placeholder="UF"
            autoCapitalize="characters"
            maxLength={2}
          />

          <FormInput
            label="CEP"
            value={cep}
            onChangeText={setCep}
            placeholder="00000-000"
            keyboardType="number-pad"
            maxLength={9}
          />
        </AppCard>

        <AppButton
          variante="primario"
          bloco
          icon="check"
          style={styles.acao}
          onPress={handleSalvar}
          loading={salvando}
        >
          Salvar alterações
        </AppButton>

        <AppButton
          variante="secundario"
          bloco
          style={styles.acao}
          onPress={() => router.back()}
          disabled={salvando}
        >
          Cancelar
        </AppButton>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: neutral.background },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  secao: {
    fontWeight: '700',
    color: neutral.onSurface,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  acao: { marginTop: spacing.md },
});
