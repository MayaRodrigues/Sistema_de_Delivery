import { Button, Dialog, Portal, Text } from 'react-native-paper';

import { useUIStore } from '@/stores/uiStore';
import { brand } from '@/theme';

/**
 * Renderiza o diálogo de confirmação global. Montado uma única vez no layout
 * raiz e acionado de qualquer tela por `await confirmar({...})`.
 *
 * `dismissable={false}`: tocar fora não fecha. Uma confirmação destrutiva exige
 * uma resposta explícita — fechar por acidente deixaria a Promise pendurada
 * para sempre.
 */
export function ConfirmDialogHost() {
  const confirmacao = useUIStore((estado) => estado.confirmacao);
  const responder = useUIStore((estado) => estado.responderConfirmacao);

  return (
    <Portal>
      <Dialog visible={!!confirmacao} dismissable={false} onDismiss={() => responder(false)}>
        <Dialog.Title>{confirmacao?.titulo}</Dialog.Title>

        <Dialog.Content>
          <Text variant="bodyMedium">{confirmacao?.mensagem}</Text>
        </Dialog.Content>

        <Dialog.Actions>
          <Button onPress={() => responder(false)}>
            {confirmacao?.textoCancelar ?? 'Cancelar'}
          </Button>

          <Button
            onPress={() => responder(true)}
            textColor={confirmacao?.destrutivo ? brand.error : undefined}
          >
            {confirmacao?.textoConfirmar ?? 'Confirmar'}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
