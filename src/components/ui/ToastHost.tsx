import { StyleSheet } from 'react-native';
import { Portal, Snackbar } from 'react-native-paper';

import { useUIStore, type TipoToast } from '@/stores/uiStore';
import { brand, neutral } from '@/theme';

/** Cor de fundo por tipo — a cor carrega significado, não é decoração. */
const CORES: Record<TipoToast, string> = {
  sucesso: brand.success,
  erro: brand.error,
  info: neutral.onSurface,
};

const ICONES: Record<TipoToast, string> = {
  sucesso: 'check-circle',
  erro: 'alert-circle',
  info: 'information',
};

/**
 * Renderiza o toast global. Montado uma única vez no layout raiz.
 *
 * O `Portal` desenha por cima de qualquer tela — inclusive de modais — então o
 * toast nunca fica escondido atrás do conteúdo.
 */
export function ToastHost() {
  const toast = useUIStore((estado) => estado.toast);
  const esconderToast = useUIStore((estado) => estado.esconderToast);

  return (
    <Portal>
      <Snackbar
        visible={!!toast}
        onDismiss={esconderToast}
        duration={3000}
        style={[styles.snackbar, { backgroundColor: toast ? CORES[toast.tipo] : undefined }]}
        icon={toast ? ICONES[toast.tipo] : undefined}
        onIconPress={esconderToast}
      >
        {toast?.mensagem}
      </Snackbar>
    </Portal>
  );
}

const styles = StyleSheet.create({
  snackbar: { marginBottom: 24 },
});
