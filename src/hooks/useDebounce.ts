import { useEffect, useState } from 'react';

/**
 * Atrasa a propagação de um valor até que ele pare de mudar por `atrasoMs`.
 *
 * Uso: busca do cardápio. Sem debounce, digitar "pizza" dispara 5 consultas ao
 * SQLite (uma por tecla) e a lista pisca a cada letra. Com 300ms, dispara uma
 * só — depois que o usuário para de digitar.
 *
 * O `clearTimeout` no cleanup é o que faz funcionar: cada tecla nova cancela o
 * timer anterior antes que ele chegue a disparar.
 */
export function useDebounce<T>(valor: T, atrasoMs = 300): T {
  const [valorComAtraso, setValorComAtraso] = useState(valor);

  useEffect(() => {
    const timer = setTimeout(() => setValorComAtraso(valor), atrasoMs);

    return () => clearTimeout(timer);
  }, [valor, atrasoMs]);

  return valorComAtraso;
}
