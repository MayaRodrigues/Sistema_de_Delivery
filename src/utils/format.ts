/**
 * Formatadores de exibição.
 *
 * Implementação manual em vez de `Intl.NumberFormat`: o suporte a Intl no
 * Hermes depende de como o engine foi compilado e varia entre Android e iOS.
 * Como só precisamos de pt-BR, uma função determinística de 5 linhas elimina
 * essa dependência de ambiente — e nunca formata "R$ 1,234.50" por engano.
 */

/** 44.9 → "R$ 44,90" · 1234.5 → "R$ 1.234,50" */
export function formatarMoeda(valor: number): string {
  const [inteiro = '0', centavos = '00'] = valor.toFixed(2).split('.');

  // Separador de milhar: insere "." a cada 3 dígitos, da direita para a esquerda.
  const inteiroFormatado = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `R$ ${inteiroFormatado},${centavos}`;
}

/** "2026-07-13 14:32:05" (formato do SQLite) → "13/07/2026" */
export function formatarData(dataISO: string): string {
  const data = new Date(dataISO.replace(' ', 'T') + 'Z');
  if (Number.isNaN(data.getTime())) return '-';

  return data.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/** "2026-07-13 14:32:05" → "13/07/2026 às 11:32" (convertido para o fuso local) */
export function formatarDataHora(dataISO: string): string {
  // O SQLite grava CURRENT_TIMESTAMP em UTC, sem o sufixo "Z". Sem forçá-lo, o
  // JS interpretaria a string como horário local e o pedido apareceria 3h no
  // futuro (no fuso do Brasil).
  const data = new Date(dataISO.replace(' ', 'T') + 'Z');
  if (Number.isNaN(data.getTime())) return '-';

  const dia = data.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return `${dia} às ${hora}`;
}

/** Trunca preservando palavras: "Pizza de calabresa artesanal" (20) → "Pizza de calabresa…" */
export function truncar(texto: string, limite: number): string {
  if (texto.length <= limite) return texto;
  return `${texto.slice(0, limite).trimEnd()}…`;
}
