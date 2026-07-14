/**
 * Identidade visual do Sabor Express.
 *
 * Fonte única de verdade das cores. Nenhum hex deve ser escrito direto em
 * componente — sempre consumir do tema (`useTheme()`) ou destas constantes.
 *
 * Semântica das cores:
 * - primary   → marca e ações principais (vermelho apetite)
 * - secondary → destaques, promoções, avaliações
 * - success   → estados positivos (pedido entregue/confirmado)
 * - error     → falhas e cancelamentos
 */
export const brand = {
  primary: '#D93025',
  primaryDark: '#A81E16',
  primaryLight: '#FFDAD5',
  secondary: '#F9A825',
  secondaryLight: '#FFF0D0',
  success: '#2E7D32',
  successLight: '#D7F0D8',
  error: '#B3261E',
  errorLight: '#F9DEDC',
  warning: '#ED6C02',
} as const;

export const neutral = {
  background: '#F7F5F5',
  surface: '#FFFBFE',
  surfaceVariant: '#F0EAEA',
  outline: '#D8D0D0',
  onSurface: '#1C1B1F',
  onSurfaceVariant: '#5F5A5A',
  white: '#FFFFFF',
} as const;

/** Cores por status do pedido — usadas nos badges de acompanhamento. */
export const statusColors = {
  PENDENTE: brand.warning,
  CONFIRMADO: '#0288D1',
  EM_PREPARO: '#7B1FA2',
  PRONTO: '#00897B',
  SAIU_PARA_ENTREGA: '#1565C0',
  ENTREGUE: brand.success,
  CANCELADO: brand.error,
} as const;
