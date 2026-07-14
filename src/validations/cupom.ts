import { z } from 'zod';

import { TipoDesconto } from '@/types/enums';

/**
 * Schema de validação para cupons.
 */
export const cupomSchema = z.object({
  codigo: z
    .string()
    .min(3, 'Código deve ter pelo menos 3 caracteres')
    .max(20, 'Código deve ter no máximo 20 caracteres')
    .toUpperCase(),
  tipoDesconto: z.nativeEnum(TipoDesconto),
  desconto: z.coerce.number().positive('Desconto deve ser positivo'),
  valorMinimo: z.coerce.number().min(0, 'Valor mínimo não pode ser negativo'),
  validade: z.string().nullable(),
  ativo: z.boolean().default(true),
});

export type CupomFormData = z.infer<typeof cupomSchema>;
