import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';

import { brand, neutral } from '@/theme';

interface AcaoHeader {
  icone: string;
  onPress: () => void;
  /** Obrigatório: ícone sozinho é invisível para leitores de tela. */
  rotuloAcessibilidade: string;
}

interface AppHeaderProps {
  titulo: string;
  subtitulo?: string;
  /** Exibe a seta de voltar (usa o histórico do router). */
  voltar?: boolean;
  acoes?: AcaoHeader[];
}

/**
 * Header padronizado (Material Appbar).
 *
 * O `Appbar.Header` já respeita a status bar (safe area), então nenhuma tela
 * precisa calcular `insets.top` manualmente.
 */
export function AppHeader({ titulo, subtitulo, voltar = false, acoes = [] }: AppHeaderProps) {
  const router = useRouter();

  return (
    <Appbar.Header style={{ backgroundColor: brand.primary }} statusBarHeight={undefined}>
      {voltar && (
        <Appbar.BackAction
          color={neutral.white}
          onPress={() => router.back()}
          accessibilityLabel="Voltar"
        />
      )}

      <Appbar.Content
        title={titulo}
        subtitle={subtitulo}
        color={neutral.white}
        titleStyle={{ fontWeight: '700' }}
      />

      {acoes.map((acao) => (
        <Appbar.Action
          key={acao.icone}
          icon={acao.icone}
          color={neutral.white}
          onPress={acao.onPress}
          accessibilityLabel={acao.rotuloAcessibilidade}
        />
      ))}
    </Appbar.Header>
  );
}
