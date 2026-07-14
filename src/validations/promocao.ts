import { z } from 'zod';

/**
 * Schema de validação para promoções.
 */
export const promocaoSchema = z.object({
  titulo: z
    .string()
    .min(3, 'Título deve ter pelo menos 3 caracteres')
    .max(100, 'Título deve ter no máximo 100 caracteres'),
  descricao: z.string().nullable(),
  desconto: z.coerce
    .number()
    .min(1, 'Desconto mínimo é 1%')
    .max(100, 'Desconto máximo é 100%'),
  produtoId: z.coerce.number().nullable(),
  ativo: z.boolean().default(true),
  validade: z.string().nullable(),
});

export type PromocaoFormData = z.infer<typeof promocaoSchema>;
