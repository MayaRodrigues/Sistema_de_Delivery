import { useCallback, useEffect, useState } from 'react';

export interface EstadoAsync<T> {
  dados: T | null;
  carregando: boolean;
  erro: string | null;
}

/**
 * Executa uma operação assíncrona (tipicamente uma consulta ao SQLite) e expõe
 * os três estados que toda tela precisa tratar: carregando, erro e sucesso.
 *
 * Padroniza o carregamento de dados em todo o app e resolve dois problemas
 * clássicos de uma só vez:
 *
 * 1. **Race condition / setState após unmount**: a flag `ativo` descarta o
 *    resultado de uma consulta que retornou depois que a tela saiu de cena.
 * 2. **Recarregar sob demanda**: `recarregar()` reexecuta a operação — usado ao
 *    voltar para a tela ou após uma escrita no banco.
 *
 * @param operacao função assíncrona; deve ser estável (envolva em `useCallback`).
 */
export function useAsync<T>(operacao: () => Promise<T>): EstadoAsync<T> & {
  recarregar: () => void;
} {
  const [estado, setEstado] = useState<EstadoAsync<T>>({
    dados: null,
    carregando: true,
    erro: null,
  });
  const [versao, setVersao] = useState(0);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);

  useEffect(() => {
    let ativo = true;

    async function executar() {
      try {
        const dados = await operacao();
        if (ativo) setEstado({ dados, carregando: false, erro: null });
      } catch (e: unknown) {
        const mensagem = e instanceof Error ? e.message : 'Ocorreu um erro inesperado.';
        if (ativo) setEstado({ dados: null, carregando: false, erro: mensagem });
      }
    }

    void executar();

    // Executado no unmount ou quando a operação muda: invalida o resultado em voo.
    return () => {
      ativo = false;
    };
  }, [operacao, versao]);

  return { ...estado, recarregar };
}
